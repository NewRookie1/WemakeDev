import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import FacilityManagerClient from "./client"
import { PageHead } from "@/components/common"

export default async function AdminFacilitiesPage() {
  await dbConnect()

  const facilities = await UserModel.find({
    facilityType: { $in: ["hospital", "clinic", "lab"] },
  }).lean()

  const doctors = await UserModel.find({
    role: "doctor",
  }).lean()

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Facilities & Doctors"
        sub="Register buildings, hand out login MPINs, manage doctors"
      />
      <FacilityManagerClient
        initialFacilities={JSON.parse(JSON.stringify(facilities))}
        initialDoctors={JSON.parse(JSON.stringify(doctors))}
      />
    </div>
  )
}
