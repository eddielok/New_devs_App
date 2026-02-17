/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";
import axios from "axios";

const HOSTAWAY_URL = "https://api.hostaway.com/v1";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: "Missing property ID" });

  try {
    let property: any = null;
    let reviews: any[] = [];

    // Call Hostaway first
    try {
      // Property
      const propRes = await axios.get(`${HOSTAWAY_URL}/listings/${id}`, {
        headers: {
          "X-API-KEY": process.env.HOSTAWAY_API_KEY,
          "Account-Id": process.env.HOSTAWAY_ACCOUNT_ID,
        },
      });
      property = propRes.data;

      // Reviews
      const reviewRes = await axios.get(`${HOSTAWAY_URL}/reviews`, {
        headers: {
          "X-API-KEY": process.env.HOSTAWAY_API_KEY,
          "Account-Id": process.env.HOSTAWAY_ACCOUNT_ID,
        },
        params: { propertyId: id },
      });

      reviews = reviewRes.data.result.map((r: any) => ({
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

      // Load local fallback JSON
      const propsPath = path.join(process.cwd(), "db", "properties.json");
      const reviewsPath = path.join(process.cwd(), "db", "reviews.json");

      const allProperties = JSON.parse(fs.readFileSync(propsPath, "utf-8"));
      const allReviews = JSON.parse(fs.readFileSync(reviewsPath, "utf-8"));

      property = allProperties.find((p: any) => p.id === id);
      reviews = allReviews.filter((r: any) => r.propertyId === id);
    }

    return res.status(200).json({ property, reviews });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong" });
  }
}
