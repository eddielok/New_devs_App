/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

const HOSTAWAY_URL = 'https://api.hostaway.com/v1/';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    let properties: any[] = [];
    let reviews: any[] = [];

    try {
      // Fetch properties
      const propRes = await axios.get(`${HOSTAWAY_URL}listings`, {
        headers: {
          'X-API-KEY': process.env.HOSTAWAY_API_KEY,
          'Account-Id': process.env.HOSTAWAY_ACCOUNT_ID,
        },
      });

      // map to only needed fields
      properties = propRes.data.map((p: any) => ({
        id: p.id,
        name: p.name,
        image: p.images?.[0] || '',
        location: p.location?.address || '',
      }));

      // Fetch all reviews (just rating + propertyId)
      const reviewRes = await axios.get(`${HOSTAWAY_URL}reviews`, {
        headers: {
          'X-API-KEY': process.env.HOSTAWAY_API_KEY,
          'Account-Id': process.env.HOSTAWAY_ACCOUNT_ID,
        },
      });

      reviews = reviewRes.data.map((r: any) => ({
        propertyId: r.propertyId,
        rating: r.rating,
      }));

    } catch (err:any) {
      console.log('Hostaway fetch failed, using local JSON fallback', err);

      properties = JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'db', 'properties.json'), 'utf-8')
      ).map((p: any) => ({
        id: p.id,
        name: p.name,
        image: p.images?.[0] || '',
        location: p.location,
      }));

      reviews = JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'db', 'reviews.json'), 'utf-8')
      ).map((r: any) => ({
        propertyId: r.propertyId,
        rating: r.rating,
      }));
    }

    // 3️⃣ Merge ratings directly into each property
    const propertiesWithRatings = properties.map((prop) => {
      const propReviews = reviews.filter((r) => r.propertyId === prop.id);
      const rating =
        propReviews.length > 0
          ? (
              propReviews.reduce((sum, r) => sum + r.rating, 0) / propReviews.length
            ).toFixed(1)
          : 'N/A';

      return {
        ...prop,
        rating,
        reviews: propReviews.length,
      };
    });

    // Return an array of properties with ratings
    res.status(200).json(propertiesWithRatings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
}
