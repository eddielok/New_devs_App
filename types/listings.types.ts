export interface IProperty {
  id: string;
  name: string;
  images: string[];
  location: string;
  beds: number;
  size: number;
  description: string;
}

export interface IListing {
  id: string;
  name: string;
  image: string;
  rating: string;
  location: string;
  reviews: number;
}

export interface IReviews {
  id: string;
  propertyId: string;
  type: 'host-to-guest' | 'guest-to-host',
  status: 'published' | 'unpublished';
  rating: number;
  channel: 'google' | 'airbnb' | 'booking.com' | 'direct';
  publicReview: string;
  reviewCategory: IReviewCategory[];
  guestName: string;
  listingName: string;
  submittedAt: Date;
}

export interface IReviewCategory {
  category: 'cleanliness' | 'communication' | 'respect_house_rules';
  rating: number;
}
