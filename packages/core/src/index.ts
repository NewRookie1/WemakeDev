import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

/* ═══════════════════════════════════════════════════════════════
   @swasthara/core — canonical shared backend primitives.
   Single dbConnect (cached-pool version, identical in all 5 copies),
   canonical User (superset: terminal's linkedPatientId + all roles),
   canonical Facility (detailed hub/register shape + strict:false so
   terminal mirror-reads keep working, plus the superadmin license
   record), createAuthOptions factory, and the canonical ai-engine
   client (ai-chat and terminal copies were byte-identical).
   Per-app files are now one-line re-export shims — auth behavior,
   roles and facility scoping are unchanged.
   ═══════════════════════════════════════════════════════════════ */

// ─── dbConnect (cached pool: stays warm via minPoolSize) ───

const MONGODB_URI = process.env.MONGODB_URI as string;

// Lazy check: the root .env is loaded by next.config.ts (dotenv), which
// happens before instrumentation runs — but never throw at module load.
function getMongoUri(): string {
  const uri = process.env.MONGODB_URI || MONGODB_URI;
  if (!uri) {
    throw new Error("Please define MONGODB_URI (root .env or environment variable)");
  }
  return uri;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    // Pool stays warm (minPoolSize) so requests reuse Atlas connections
    // instead of paying a multi-second TLS handshake per cold connect.
    cached.promise = mongoose.connect(getMongoUri(), {
      minPoolSize: 2,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    });
  }

  cached.conn = await cached.promise;

  return cached.conn;
}

// ─── User model (canonical superset) ───

export type UserRole =
  | "admin"
  | "doctor"
  | "lab_technician"
  | "receptionist"
  | "user"
  | "patient"
  | "superadmin"
  | "pharmacist"
  | "hr";

export interface IUser extends mongoose.Document {
  email?: string;
  password?: string;
  mpin?: string;
  name: string;
  role: UserRole;
  facilityType?: "hospital" | "clinic" | "lab";
  specialization?: string;
  ward?: string;
  facilityId?: string;
  phone?: string;
  // Links a "patient"-role login to its Patient record so own-record
  // scoping can be enforced (patients see only their own files).
  linkedPatientId?: mongoose.Schema.Types.ObjectId;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new mongoose.Schema<IUser>(
  {
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
    },
    mpin: {
      type: String,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: [
        "admin",
        "doctor",
        "lab_technician",
        "receptionist",
        "user",
        "patient",
        "superadmin",
        "pharmacist",
        "hr",
      ],
      default: "user",
    },
    specialization: {
      type: String,
      default: null,
    },
    ward: {
      type: String,
      default: null,
    },
    facilityType: {
      type: String,
      enum: ["hospital", "clinic", "lab"],
    },
    facilityId: {
      type: String,
      index: true,
    },
    linkedPatientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      index: true,
      sparse: true,
    },
    phone: {
      type: String,
      default: null,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

UserSchema.pre("save", async function () {
  if (this.isModified("password") && this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  // Admin logic handled dynamically in API/Auth routes or via special Mpin records.
});

UserSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export const UserModel =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

// ─── Facility model (canonical superset) ───
// Detailed hospital record captured at registration (10 sections).
// strict:false so every section the Register app captures passes through
// untouched, terminal mirror-reads keep working, and the superadmin
// license record coexists on the same `facilities` collection.

export type LicenseStatus = "active" | "pending" | "suspended" | "expired";

export interface IFacilityLicense {
  status?: LicenseStatus;
  number?: string;
  issuedAt?: Date;
  expiresAt?: Date;
  verifiedAt?: Date;
  verifiedBy?: string;
  notes?: string;
}

export interface IFacility extends mongoose.Document {
  facilityId: string;
  facilityType?: string;
  adminUserId?: mongoose.Types.ObjectId;
  basic?: any;
  location?: any;
  emergency?: any;
  departments?: string[];
  capacity?: any;
  doctors?: any[];
  facilities?: string[];
  services?: string[];
  operations?: any;
  ambulance?: any;
  license?: IFacilityLicense;
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema = new mongoose.Schema(
  {
    name: String,
    specialization: String,
    qualification: String,
    department: String,
    experience: String,
    availability: String,
    opdTimings: String,
    emergencyDuty: { type: Boolean, default: false },
  },
  { _id: false },
);

const FacilityLicenseSchema = new mongoose.Schema<IFacilityLicense>(
  {
    status: {
      type: String,
      enum: ["active", "pending", "suspended", "expired"],
      default: "pending",
    },
    number: String,
    issuedAt: Date,
    expiresAt: Date,
    verifiedAt: Date,
    verifiedBy: String,
    notes: String,
  },
  { _id: false },
);

const FacilitySchema = new mongoose.Schema<IFacility>(
  {
    facilityId: { type: String, required: true, unique: true, index: true },
    facilityType: { type: String, default: "hospital" },
    adminUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // 1. Basic details
    basic: {
      name: { type: String, required: true },
      nature: String, // Government / Private / Trust / Multispecialty
      logoUrl: String,
      regNumber: String,
      accreditation: String,
      establishedYear: String,
      website: String,
      phone: String,
      altPhone: String,
      email: String,
      emergencyNumber: String,
    },

    // 2. Location
    location: {
      address: String,
      city: String,
      district: String,
      state: String,
      lat: Number,
      lng: Number,
      parking: { type: Boolean, default: false },
      ambulanceEntrance: String,
      emergencyEntrance: String,
    },

    // 3. Emergency & ambulance readiness
    emergency: {
      available247: { type: Boolean, default: false },
      traumaCentre: { type: Boolean, default: false },
      ambulanceAvailable: { type: Boolean, default: false },
      icuAmbulance: { type: Boolean, default: false },
      neonatalAmbulance: { type: Boolean, default: false },
      emergencyContact: String,
      edStatus: String, // Open / On divert / Closed
      waitingMins: Number,
      receivingCapability: String, // Can receive / Limited / Critical only
    },

    // 4. Departments
    departments: [String],

    // 5. Beds & critical-care capacity
    capacity: {
      totalBeds: Number,
      availableBeds: Number,
      icuBeds: Number,
      icuAvailable: Number,
      nicuBeds: Number,
      picuBeds: Number,
      generalBeds: Number,
      isolationBeds: Number,
      ventilators: Number,
      oxygen: String, // Piped / Cylinders / Both / None
      bloodBank: { type: Boolean, default: false },
    },

    // 6. Doctors & medical staff
    doctors: [DoctorSchema],

    // 7. Facilities (checklist)
    facilities: [String],

    // 8. Services (checklist)
    services: [String],

    // 9. Operational information
    operations: {
      open: { type: Boolean, default: true },
      emergency247: { type: Boolean, default: false },
      opdHours: String,
      visitingHours: String,
      admissionProcedure: String,
      referralProcedure: String,
      insurance: String,
      cashless: { type: Boolean, default: false },
    },

    // 10. Ambulance-specific information
    ambulance: {
      count: Number,
      types: [String], // BLS / ALS / ICU / Neonatal
      responseMins: Number,
      chargePerKm: Number,
      serviceRadiusKm: Number,
      gpsTracking: { type: Boolean, default: false },
      contact: String,
    },

    // Platform license record the superadmin reviews.
    license: { type: FacilityLicenseSchema, default: undefined },
  },
  { timestamps: true, strict: false, collection: "facilities" },
);

export const FacilityModel =
  mongoose.models.Facility || mongoose.model<IFacility>("Facility", FacilitySchema);

// ─── createAuthOptions factory ───
// Captures each app's exact login behavior:
// - hub:        allowedRoles ["admin","hr"], facilityId in token/session
// - pharmacy:   allowedRoles ["pharmacist","admin"]
// - superadmin: allowedRoles ["superadmin"]
// - terminal:   facilityGating=true — admin bypass + lab/clinic/hospital
//               gating, facilityId + facilityType in token/session.
// Auth behavior, roles and facility scoping are unchanged — the per-app
// lib/auth-options.ts files now just call this factory.

export function createAuthOptions(opts: {
  allowedRoles?: string[] | null;
  facilityGating?: boolean;
  unauthorizedMessage?: string;
  includeFacilityId?: boolean;
}): NextAuthOptions {
  if (opts.facilityGating) {
    return {
      providers: [
        CredentialsProvider({
          name: "Credentials",
          credentials: {
            mpin: { label: "MPIN", type: "password" },
            type: { label: "Type", type: "text" }, // "lab" | "clinic" | "hospital"
          },
          async authorize(credentials) {
            if (!credentials?.mpin) {
              throw new Error("MPIN is required.");
            }

            const mpin = credentials.mpin;

            try {
              await dbConnect();

              // Check for Admin (must be an explicitly provisioned admin user in the DB —
              // there is no default/hardcoded admin PIN. Provision admins via a seed
              // script or the admin console, with a randomly generated MPIN.)
              const adminUser = await UserModel.findOne({ role: "admin", mpin: mpin });
              if (adminUser) {
                return {
                  id: adminUser._id.toString(),
                  name: adminUser.name || "Admin",
                  role: "admin",
                };
              }

              // Check for Facility (Clinic/Lab = 4 digit, Hospital = 6 digit)
              const user = await UserModel.findOne({ mpin: mpin });

              if (!user) {
                throw new Error("No facility found with this MPIN.");
              }

              if (user.role === "admin") {
                return {
                  id: user._id.toString(),
                  name: user.name,
                  role: "admin",
                };
              }

              // Separate logins per facility kind: the Lab box only accepts lab
              // staff, the Clinic box only clinic staff. The Hospital box accepts
              // hospital staff plus legacy users without a facilityType set.
              const loginType = credentials.type as string | undefined;
              const fType = user.facilityType as string | undefined;
              const isLabUser = fType === "lab" || user.role === "lab_technician";
              if (loginType === "lab" && !isLabUser) {
                throw new Error("This MPIN is not registered as a Lab. Use the matching login below.");
              }
              if (loginType === "clinic" && fType !== "clinic") {
                throw new Error("This MPIN is not registered as a Clinic. Use the matching login below.");
              }
              if (loginType === "hospital" && fType && fType !== "hospital") {
                throw new Error("This MPIN belongs to a Lab/Clinic. Use the matching login below.");
              }

              return {
                id: user._id.toString(),
                name: user.name,
                role: user.role || "user",
                facilityId: user.facilityId,
                facilityType: fType,
              };
            } catch {
              throw new Error("Error while fetching user.");
            }
          },
        }),
      ],
      callbacks: {
        async jwt({ token, user }) {
          if (user) {
            token.id = user.id;
            token.role = (user as any).role;
            token.facilityId = (user as any).facilityId;
            token.facilityType = (user as any).facilityType;
          }
          return token;
        },
        async session({ session, token }) {
          if (session.user) {
            (session.user as any).id = token.id as string;
            (session.user as any).role = token.role as string;
            (session.user as any).facilityId = token.facilityId as string | undefined;
            (session.user as any).facilityType = token.facilityType as string | undefined;
          }
          return session;
        },
      },
      pages: {
        signIn: "/login",
        error: "/login",
      },
      session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60,
      },
      secret: process.env.NEXTAUTH_SECRET,
    };
  }

  const ALLOWED_ROLES = opts.allowedRoles ?? [];
  const unauthorizedMessage = opts.unauthorizedMessage ?? "Not authorized.";
  const includeFacilityId = opts.includeFacilityId ?? false;

  return {
    providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          mpin: { label: "MPIN", type: "password" },
        },
        async authorize(credentials) {
          if (!credentials?.mpin) throw new Error("MPIN is required.");
          try {
            await dbConnect();
            const user = await UserModel.findOne({ mpin: credentials.mpin });
            if (!user || !ALLOWED_ROLES.includes(user.role)) {
              throw new Error(unauthorizedMessage);
            }
            return {
              id: user._id.toString(),
              name: user.name,
              role: user.role,
              ...(includeFacilityId ? { facilityId: user.facilityId } : {}),
            };
          } catch (e: any) {
            throw new Error(e.message || "Login failed.");
          }
        },
      }),
    ],
    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          token.id = user.id;
          token.role = (user as any).role;
          if (includeFacilityId) token.facilityId = (user as any).facilityId;
        }
        return token;
      },
      async session({ session, token }) {
        if (session.user) {
          (session.user as any).id = token.id as string;
          (session.user as any).role = token.role as string;
          if (includeFacilityId)
            (session.user as any).facilityId = token.facilityId as string | undefined;
        }
        return session;
      },
    },
    pages: { signIn: "/login", error: "/login" },
    session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
    secret: process.env.NEXTAUTH_SECRET,
  };
}

// AI-engine client lives in ./ai-engine.ts (client-safe, zero deps) so
// "use client" pages can import it without pulling mongoose/bcrypt.
// Re-exported here for server-side `import { x } from "@swasthara/core"`.
export * from "./ai-engine";
