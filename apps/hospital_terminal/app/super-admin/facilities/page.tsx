import { dbConnect } from "@/lib/dbConnect"
import UserModel from "@/model/User"
import BedModel from "@/model/Bed"
import FacilityClient from "./client"
import { PageHead } from "@/components/common"

export default async function SuperAdminFacilitiesPage() {
  await dbConnect()

  const [facilities, totalBeds, totalUsers] = await Promise.all([
    UserModel.find({ facilityType: { $in: ["hospital", "clinic", "lab"] } })
      .sort({ createdAt: -1 })
      .lean(),
    BedModel.countDocuments(),
    UserModel.countDocuments(),
  ])

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Super Admin · Facilities"
        sub={`${facilities.length} facilitie(s) · full control: add, edit, MPINs, remove`}
      />
      <FacilityClient
        initialFacilities={JSON.parse(JSON.stringify(facilities))}
        stats={{ totalBeds, totalUsers }}
      />
    </div>
  )
}
