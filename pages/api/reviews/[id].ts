/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";
import axios from "axios";

const HOSTAWAY_URL = "https://api.hostaway.com/v1";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query; // propertyId or review id
  const filePath = path.join(process.cwd(), "db", "reviews.json");

  if (!id) {
    return res.status(400).json({ error: "Missing property ID or review ID" });
  }

  // GET: Fetch reviews by propertyId
  if (req.method === "GET") {
    try {
      let reviews: any[] = [];

      try {
        const response = await axios.get(`${HOSTAWAY_URL}/reviews`, {
          headers: {
            "X-API-KEY": process.env.HOSTAWAY_API_KEY,
            "Account-Id": process.env.HOSTAWAY_ACCOUNT_ID,
          },
          params: { propertyId: id },
        });

        reviews = response.data.result.map((r: any) => ({
          id: r.id,
          propertyId: r.propertyId,
          rating: r.rating,
          status: r.status || "published",
          type: r.type || "guest",
          channel: r.channel || "Direct",
          publicReview: r.publicReview || "",
          reviewCategory: r.reviewCategory || [],
          guestName: r.guestName || "Anonymous",
          submittedAt: r.submittedAt,
          listingName: r.listingName,
        }));
      } catch (error) {
        console.log("Hostaway fetch failed, using fallback JSON", error);

        const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        reviews = data.filter((r: any) => r.propertyId === id);
      }

      return res.status(200).json({ reviews });
    } catch (err) {
      console.error("Error fetching reviews:", err);
      return res.status(500).json({ error: "Something went wrong" });
    }
  }

  // PATCH: Update review (e.g., make it public)
  else if (req.method === "PATCH") {
    try {
      const { isPublic, ...fieldsToUpdate } = req.body;
      const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      const reviewIndex = data.findIndex((r: any) => String(r.id) === String(id));

      if (reviewIndex === -1) {
        return res.status(404).json({ error: "Review not found" });
      }

      // Update allowed fields (isPublic, rating, comment, etc.)
      data[reviewIndex] = {
        ...data[reviewIndex],
        ...fieldsToUpdate,
        ...(isPublic !== undefined ? { isPublic } : {}),
      };

      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

      return res.status(200).json({
        message: "Review updated successfully",
        review: data[reviewIndex],
      });
    } catch (error: any) {
      console.error("Error updating review:", error);
      return res.status(500).json({ error: "Failed to update review" });
    }
  }

  //Method not allowed
  else {
    return res.status(405).json({ error: "Method not allowed" });
  }
}
