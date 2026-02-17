'use client'
/* eslint-disable @next/next/no-img-element */
import { CloseButton, Popover, PopoverButton, PopoverPanel, Switch } from "@headlessui/react";
import { Building, Building2Icon, ChevronDown, MessageCircle,  MoveUp, Search, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useState, useMemo, useEffect } from "react";
import axios from 'axios';
import { IListing, IReviews } from "@/types/listings.types";
import { ClipLoader } from "react-spinners";
import { toast } from 'sonner';

interface Filters {
  endDate: Date;
  startDate: Date;
  category: string;
  channel: string;
  rating: number;
}

interface Stats {
  properties: number;
  ratings: number;
  reviews: number;
  growth: number;
}

export default function Home() {
  //const categories = ['All', 'Cleanliness', 'Communication', 'Respect'];
  const channels = ['All', 'Google', 'Airbnb', 'Booking.com', 'Direct'];

  const [stats, setStats] = useState<Stats>({
    properties: 0,
    ratings: 0,
    reviews: 0,
    growth: 0,
  });

  const [listings, setListings] = useState<IListing[]>([]);
  const [reviews, setReviews] = useState<IReviews[]>([]);
  const [loading, setLoading] = useState({properties: true, reviews: false});

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>({startDate: new Date("2025-01-01"), endDate: new Date(), category: 'all', channel: 'all', rating: 0});


  const fetchReviews = async (id:string)=>{
    setLoading((prev) => ({...prev, reviews:true}));
    try {
      const res = await axios.get(`/api/reviews/${id}`);
      console.log(res.data);
      setReviews(res.data.reviews);
    } catch (err) {
      console.error('Failed to fetch review', err);
    } finally {
      setLoading((prev) => ({...prev, reviews:false}))
    }
  }

  useEffect(() => {
    async function fetchProperties(){
      try {
        const res = await axios.get('/api/properties');
        setListings(res.data);

        const propertiesCount = res.data.length;
        const totalRating = res.data.reduce((sum: number, item: IListing) => sum + (Number(item.rating) || 0), 0);
        const avgRating = +(totalRating / (propertiesCount || 1)).toFixed(2);
        const totalReviews = res.data.reduce((sum: number, item: IListing) => sum + (item.reviews || 0), 0);
        const growth = +(Math.random() * 10).toFixed(1);

        setStats({
          properties: propertiesCount,
          ratings: avgRating,
          reviews: totalReviews,
          growth,
        });

      } catch(err) {
        console.error('Failed to fetch properties', err);
      } finally {
        setLoading((prev) => ({...prev, properties:false}));
      }
    }
    fetchProperties();
  }, []);
  
  
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      // Filter by rating
      if (filters.rating && r.rating < filters.rating) return false;

      // Filter by category
      if (filters.category && filters.category.toLowerCase() !== 'all') {
        const hasCategory = r.reviewCategory.some(
          (cat) => cat.category.toLowerCase() === filters.category.toLowerCase()
        );
        if (!hasCategory) return false;
      }

      // Filter by channel (if applicable)
      if (filters.channel && filters.channel.toLowerCase() !== 'all') {
        if (r.channel.toLowerCase() !== filters.channel.toLowerCase()) return false;
      }

      //Filter by date range
      const submitted = new Date(r.submittedAt);
      if (filters.startDate && submitted < filters.startDate) return false;
      if (filters.endDate && submitted > filters.endDate) return false;

      return true;
    });
  }, [filters.category, filters.channel, filters.endDate, filters.rating, filters.startDate, reviews]);

  const filteredProperties = useMemo(()=>{
    return listings.filter((l) => {
      const results = 
        !search || 
        l.name.toLowerCase().includes(search.toLowerCase()) || 
        l.location.toLowerCase().includes(search.toLowerCase());
      return results;
    })
  }, [listings, search]);

  const handlePublic = async (id: string) => {
    try {
      // First local update
      setReviews(prev =>
        prev.map(r =>
          r.id === id
            ? { ...r, status: r.status === "published" ? "unpublished" : "published" }
            : r
        )
      );
      const review = reviews.find(r => r.id === id);
      if (!review) return;
      const newStatus = review.status === "published" ? "unpublished" : "published";

      await axios.patch(`/api/reviews/${id}`, {
        status: newStatus,
        isPublic: newStatus === "published",
      });

      toast(`Review ${id} is now ${newStatus}`);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast("Failed to update review:");

      // Roll back on failure
      setReviews(prev =>
        prev.map(r =>
          r.id === id
            ? { ...r, status: r.status === "published" ? "unpublished" : "published" }
            : r
        )
      );
    }
  };

  return (
    <main className="mx-auto space-y-6 md:space-y-12 max-w-7xl px-5 md:px-14 py-20">
      <div className="flex flex-col gap-2 items-start">
        <h3 className="font-bold text-2xl md:text-4xl text-primary">Managers Dashboard</h3>
        <p className="text-sm text-foreground/70">Monitor performance and manage reviews across all properties</p>
      </div>      

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
        <div className="border border-foreground/5 flex flex-row justify-between items-center gap-2 bg-white p-4 w-full">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Total Properties</span>
            <h4 className="font-bold text-lg md:text-xl">{stats.properties}</h4>
            <span className="text-xs text-foreground/40 flex flex-row gap-1 items-center">
              <MoveUp size={10}/>
              <span>2 new</span>
            </span>
          </div>
          <span className="bg-primary text-secondary p-1.5 rounded-md">
            <Building/>
          </span>
        </div>
        <div className="border border-foreground/5 flex flex-row justify-between items-center gap-2 bg-white p-4 w-full">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Average Ratings</span>
            <h4 className="font-bold text-lg md:text-xl">{stats.ratings}</h4>
            <span className="text-xs text-foreground/40 flex flex-row gap-1 items-center">
              <MoveUp size={10}/>
              <span>0.4</span>
            </span>
          </div>
          <span className="bg-primary text-secondary p-1.5 rounded-md">
            <Star/>
          </span>
        </div>
        <div className="border border-foreground/5 flex flex-row justify-between items-center gap-2 bg-white p-4 w-full">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Total Reviews</span>
            <h4 className="font-bold text-lg md:text-xl">{stats.reviews}</h4>
            <span className="text-xs text-foreground/40 flex flex-row gap-1 items-center">
              <MoveUp size={10}/>
              <span>12%</span>
            </span>
          </div>
          <span className="bg-primary text-secondary p-1.5 rounded-md">
            <MessageCircle/>
          </span>
        </div>
        <div className="border border-foreground/5 flex flex-row justify-between items-center gap-2 bg-white p-4 w-full">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Growth</span>
            <h4 className="font-bold text-lg md:text-xl">+{stats.growth}%</h4>
            <span className="text-xs text-foreground/40 flex flex-row gap-1 items-center">
              <MoveUp size={10}/>
              <span>vs last month</span>
            </span>
          </div>
          <span className="bg-primary text-secondary p-1.5 rounded-md">
            <TrendingUp/>
          </span>
        </div>
      </div>

      {/** Properties */}
      <div className="flex flex-col gap-4 md:gap-6 w-full border border-foreground/5 p-4">

        <h4 className="text-lg font-bold md:text-xl">Properties</h4>
        {/* Search */}
        <div className="flex items-center border border-foreground/10 md:flex-2/3 rounded-lg px-4 py-2">
          <Search size={18} className="text-foreground/70 mr-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for properties"
            className="w-full bg-transparent outline-none text-sm placeholder-foreground/40"
          />
        </div>

        {
          loading.properties ? (
            <div className="p-4 flex flex-col items-center justify-center">
              <ClipLoader color={"#323927"}/>
            </div>
          ) : !loading.properties && filteredProperties.length > 0 
              ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-4">
                  {filteredProperties.slice(0,3).map((property, idx) => {
                    return(
                      <div key={idx} className="flex flex-col gap-4 border border-foreground/5 pb-3 bg-white">
                        <div className="h-40 md:h-[200px] bg-foreground/5 relative">
                          <img
                            src={property.image}
                            alt={property.name}
                            className="absolute inset-0 w-full h-full object-cover text-xs"
                          />
                          <span className="absolute top-5 right-5 bg-white rounded-full px-2 py-1.5 flex flex-row gap-1.5 items-center">
                            <Star size={10} className="fill-amber-500  text-amber-500"/>
                            <span className="text-xs font-semibold">{property.rating}</span>
                          </span>
                        </div>
                        
                        <div className="flex flex-row gap-4 items-start justify-between px-3">
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-lg text-primary">{property.name}</span>
                            <span className="text-[13px] text-foreground/70">{property.location}</span>
                          </div>
                          <span className="bg-secondary py-1.5 text-primary text-xs font-semibold rounded-full px-2.5">{property.reviews} Reviews</span>
                        </div>                
                        <button onClick={()=>fetchReviews(property.id)} className="mx-3 rounded cursor-pointer duration-300 transition-all hover:bg-primary/80 bg-primary text-secondary text-sm font-semibold py-2">View Reviews</button>
                      </div>
                  )})}
                </div>
              )
              : (
                <div className="flex flex-col items-center justify-center p-6">
                  <Building2Icon size={75} className="text-primary my-4"/>
                  <h2 className="text-2xl font-bold text-primary mb-2">Property not found</h2>
                  <p className="text-foreground/60 text-sm">No properties matching &quot;{search}&quot;.</p>
                </div>
              )
        }

      </div>

      {/*Reviews Section */}
      {reviews.length > 0 && !loading.reviews ? (
        <div className="w-full border border-foreground/5 space-y-4 md:space-y-6 p-4">
          <span className="flex flex-row justify-between items-center">
            <h4 className="text-lg font-bold md:text-xl py-2">{reviews[0].listingName || "Select a property"} Reviews</h4>
            <Link target="_blank" href={`/details/${reviews[0].propertyId}`} className="text-primary text-sm font-semibold underline underline-offset-4 decoration-primary">View Details</Link>
          </span>

          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 items-center">

            {/*
            <div className="flex flex-col text-sm gap-1.5">
              <label htmlFor="category" className="font-semibold ">Category</label>
              <Popover className={'relative'}>
                <PopoverButton className={'border w-full flex flex-row justify-between items-center capitalize border-foreground/10 rounded-lg px-4 py-2 bg-transparent outline-none text-sm placeholder-foreground/40'}>
                  {filters.category === '' ? 'Select category' : filters.category}
                  <ChevronDown size={14}/>
                </PopoverButton>
                <PopoverPanel className={'absolute max-h-60 z-10 bg-background border border-foreground/10 w-full mt-2 rounded-lg divide-y divide-foreground/10'}>
                  {categories.map((opt, idx) => {
                    const lower = opt.toLowerCase();
                    const isActive = filters.category.toLowerCase() === lower;
                    return(
                      <CloseButton 
                        key={idx} 
                        onClick={()=>{setFilters((prev) => ({...prev, category: lower}))}}
                        className={`cursor-pointer w-full text-left text-sm p-2 ${idx === 0 ? 'rounded-t' : idx+1 === categories.length ? 'rounded-b' : ''} flex items-center gap-2 transition ${
                          isActive
                            ? 'bg-foreground/10 text-foreground'
                            : 'text-foreground/70 hover:bg-foreground/5'
                        }`}
                      >
                        {opt}
                      </CloseButton>
                    )
                  })}
                </PopoverPanel>
              </Popover>
            </div>
            */}

            <div className="flex flex-col text-sm gap-1.5">
              <label htmlFor="channel" className="font-semibold ">Channels</label>
              <Popover className={'relative'}>
                <PopoverButton className={'border w-full flex flex-row justify-between items-center border-foreground/10 rounded-lg px-4 py-2 bg-transparent outline-none text-sm placeholder-foreground/40'}>
                  {filters.channel === '' ? 'Select channel' : filters.channel}
                  <ChevronDown size={14}/>
                </PopoverButton>
                <PopoverPanel className={'absolute max-h-60 z-10 bg-background border border-foreground/10 w-full mt-2 rounded-lg divide-y divide-foreground/10'}>
                  {channels.map((opt, idx) => {
                    const lower = opt.toLowerCase();
                    const isActive = filters.channel.toLowerCase() === lower;
                    return(
                      <CloseButton 
                        key={idx} 
                        onClick={()=>{setFilters((prev) => ({...prev, channel: lower}))}}
                        className={`cursor-pointer w-full text-left text-sm p-2 ${idx === 0 ? 'rounded-t' : idx+1 === channels.length ? 'rounded-b' : ''} flex items-center gap-2 transition ${
                          isActive
                            ? 'bg-foreground/10 text-foreground'
                            : 'text-foreground/70 hover:bg-foreground/5'
                        }`}
                      >
                        {opt}
                      </CloseButton>
                    )
                  })}
                </PopoverPanel>
              </Popover>
            </div>

            <div className="flex flex-col text-sm gap-1.5">
              <span className="flex flex-row gap-2 justify-between items-center">
                <label htmlFor="rating" className="font-semibold">Ratings</label>
                <span className="font-semibold">{filters.rating}/10</span>
              </span>
              <div className="flex flex-row gap-2 border border-foreground/10 rounded-lg px-4 py-2 bg-transparent">
                <input
                  id="rating"
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={filters.rating}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, rating: parseFloat(e.target.value)}))
                  }
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-col text-sm gap-1.5">
              <label htmlFor="start_date" className="font-semibold ">Start Date</label>
              <input
                type="date"
                value={filters.startDate.toISOString().slice(0, 10)}
                onChange={(e) => setFilters((prev)=> ({...prev, startDate: new Date(e.target.value)}))}
                className="border border-foreground/10 rounded-lg px-4 py-2 bg-transparent outline-none text-sm placeholder-foreground/40"
              />
            </div>

            <div className="flex flex-col text-sm gap-1.5">
              <label htmlFor="end_date" className="font-semibold ">End Date</label>
              <input
                type="date"
                value={filters.endDate.toISOString().slice(0, 10)}
                onChange={(e) => setFilters((prev)=> ({...prev, endDate: new Date(e.target.value)}))}
                className="border border-foreground/10 rounded-lg px-4 py-2 bg-transparent outline-none text-sm placeholder-foreground/40"
              />
            </div>
          </div>

          <table className="w-full text-left text-sm text-foreground/90 border rounded-lg">
            <thead>
              <tr className="border-b border-foreground/5"> 
                <th className="px-4 py-2">Avg. Rating</th>
                <th className="px-4 py-2">Categories</th>
                <th className="px-4 py-2">Channel</th>
                <th className="px-4 py-2">Comment</th>
                <th className="px-4 py-2">Guest</th>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Public</th>
              </tr>
            </thead>

            <tbody>
              {filteredReviews.map((review) => (
                <tr
                  key={review.id}
                  className="border-b border-foreground/5 text-foreground/90 hover:bg-foreground/5 transition"
                >
                  <td className="px-4 py-2 font-semibold">{review.rating.toFixed(1)}/10</td>

                  {/* Categories */}
                  <td className="px-4 py-2">
                    <div className="flex flex-wrap gap-1.5">
                      {review.reviewCategory.map((cat, i) => (
                        <span
                          key={i}
                          className="text-xs bg-secondary text-primary px-2 py-1 rounded-md"
                        >
                          {cat.category.replaceAll("_", " ")}:{" "}
                          <span className="font-semibold">{cat.rating}</span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-2 text-foreground/70">{review.channel}</td>
                  <td className="px-4 py-2 text-foreground/70">{review.publicReview}</td>
                  <td className="px-4 py-2 text-foreground/70">{review.guestName}</td>
                  <td className="px-4 py-2 text-foreground/70">
                    {new Date(review.submittedAt).toLocaleDateString()}
                  </td>

                  <td className="px-4 py-2">
                    <Switch
                      checked={review.status === 'published'}
                      onChange={() => {handlePublic(review.id)}}
                      className="group relative flex h-7 w-12 cursor-pointer rounded-full bg-secondary p-1 transition data-[checked]:bg-primary"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none inline-block size-5 translate-x-0 rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                      />
                    </Switch>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : loading.reviews && (
        <div className="w-full border border-foreground/5 p-6 flex flex-col items-center">
          <ClipLoader color={"#323927"}/>
        </div>
      )}
    </main>
  );
}