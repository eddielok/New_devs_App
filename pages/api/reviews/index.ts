/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

const HOSTAWAY_URL = 'https://api.hostaway.com/v1/';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    let reviews: any[] = [];

    try {

      // Fetch all reviews (just rating + propertyId)
      const response = await axios.get(`${HOSTAWAY_URL}/reviews`, {
        headers: {
          'X-API-KEY': process.env.HOSTAWAY_API_KEY,
          'Account-Id': process.env.HOSTAWAY_ACCOUNT_ID,
        },
      });

      const data = response.data?.result || response.data?.reiews || response.data;

      reviews = data.map((r: any) => ({
        id: r.id,
        propertyId: r.propertyId || '',
        rating: r.rating,
        status: r.status,
        type: r.type,
        channel: r.channel,
        publicReview: r.channel,
        reviewCategory: r.reviewCategory,
        guestName: r.guestName,
        submittedAt: r.submittedAt,
        listingName: r.listingName,
      }));
    } catch (err) {
      console.log('Hostaway fetch failed, using local JSON fallback', err);

      // Fallback to local dummy data
      const filePath = path.join(process.cwd(), 'db', 'reviews.json');
      const fileData = fs.readFileSync(filePath, 'utf-8');
      reviews = JSON.parse(fileData);
    }

    // Optional: filter by propertyId
    const { propertyId } = req.query;
    if (propertyId) {
      reviews = reviews.filter((r) => r.propertyId === propertyId);
    }

    // ✅ Send reviews back to frontend
    res.status(200).json(reviews);
  } catch (err: any) {
    console.error('API Error:', err.message);
    res.status(500).json({ error: 'Something went wrong while fetching reviews' });
  }
}
