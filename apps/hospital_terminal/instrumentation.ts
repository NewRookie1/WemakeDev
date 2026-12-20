export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  if (process.env.NODE_ENV === "production") return

  // Dev/local mode only: verify DB connectivity & check empty DB on boot.
  try {
    const { dbConnect } = await import("./lib/dbConnect")
    const { default: UserModel } = await import("./model/User")
    const { seedDatabase } = await import("./lib/seed")

    await dbConnect()
    const count = await UserModel.countDocuments()
    if (count === 0) {
      await seedDatabase()
      console.log("[boot] empty database — register the first facility via the Registration app")
    }
  } catch (err) {
    console.error("[boot] auto-seed skipped:", err)
    const msg = err instanceof Error ? err.message : ""
    if (/auth/i.test(msg)) {
      console.error(
        "[boot] HINT: MongoDB Atlas rejected the credentials in MONGODB_URI (root .env). " +
          "Reset the DB user's password in Atlas Console > Database Access, update " +
          "MONGODB_URI in the repo-root .env (letters+digits password only), then verify " +
          "with: node scripts\\check_mongo.cjs"
      )
    }
  }
}
