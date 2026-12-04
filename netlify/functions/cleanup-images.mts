// Netlify scheduled function (CRON): runs once a day on the production deploy and asks the app
// to delete Cloudinary images nothing uses any more (app/api/cron/cleanup-images).
// https://docs.netlify.com/build/functions/scheduled-functions/

export default async function cleanupImages() {
  const response = await fetch(`${process.env.URL}/api/cron/cleanup-images`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  console.log("Image cleanup:", response.status, await response.text());
}

export const config = { schedule: "@daily" };
