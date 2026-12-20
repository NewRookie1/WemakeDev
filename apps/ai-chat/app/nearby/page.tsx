import NearbyClient from "./nearby-client";

export const metadata = {
  title: "Nearby Healthcare",
  description: "Hospitals, clinics, pharmacies and blood banks near you",
};

export default function NearbyPage() {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <NearbyClient />
    </div>
  );
}
