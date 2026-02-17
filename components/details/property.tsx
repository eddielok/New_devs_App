'use client';
/* eslint-disable @next/next/no-img-element */
import { IProperty, IReviews } from "@/types/listings.types";
import { ArrowLeft, BedDouble, Building2Icon, Coffee, DoorOpen, Dumbbell, GlassWater, Heater, MapPin, Microwave, PawPrint, RulerDimensionLine, WashingMachine } from "lucide-react";
import { useState, useEffect } from 'react';
import axios from 'axios';
import { ClipLoader } from "react-spinners";
import Link from "next/link";

export default function Property(){
  const [loading, setLoading] = useState(true);
  const [property, setProperty] = useState<IProperty>();
  const [reviews, setReviews] = useState<IReviews[]>([]);

  useEffect(()=>{
    const parts = window.location.pathname.split('/');
    const id = parts[parts.length - 1];
    console.log(id);

    axios
      .get(`/api/properties/${id}`)
      .then((res) =>  {
        setProperty(res.data.property);
        setReviews(res.data.reviews);
      })
      .catch((err) => console.error(err))
      .finally(()=> setLoading(false));
  }, []);

  return(
    <main className="min-h-screen mx-auto px-2 py-24 space-y-6 md:space-y-8 md:px-12">
      <Link href='/' className=""><ArrowLeft className="mb-6"/></Link>
      
      {loading && (
        <div className="flex items-center justify-center py-24">
          <ClipLoader/>
        </div>
      )}

      {!loading && (!property || !property.name) ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Building2Icon size={75} className="text-primary my-4"/>
          <h2 className="text-2xl font-bold text-primary mb-2">Property not found</h2>
          <p className="text-foreground/60 text-sm">No information available for this property.</p>
        </div>
      ) : !loading && (
        <div className="px-3 flex flex-col gap-6 md:gap-8 md:px-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-primary font-bold text-2xl md:text-4xl">{property?.name}</h2>
            <span className="flex flex-row gap-1 items-center font-medium text-foreground/60">
              <MapPin size={14}/>
              <span>{property?.location}</span>
            </span>
          </div>
          {/* Image Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            {/* Left Large Image */}
            <div className="relative md:col-span-2 h-80 md:h-[550px] bg-foreground/10">
              <img
                src={property?.images[0] || "https://storage.googleapis.com/xxug-eoua-82rr.f2.xano.io/vault/MMQnrnaT/dmHBzs6RYMCBHfvVjDgr5Bx6brM/Y00QsA../zA_D8Y44hdf_V7gBBKilxZ013wjrBL1SesqkL62C45w.jpeg"}
                alt="image"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>

            {/* Middle Column - Two Stacked Images */}
            <div className="grid grid-rows-2 gap-2 h-80 md:h-[550px]">
              <div className="relative bg-foreground/10">
                <img
                  src={"https://storage.googleapis.com/xxug-eoua-82rr.f2.xano.io/vault/MMQnrnaT/yRq1VcBQ0coAq0cidFLbaWj7x0o/1GG-ww../kr_5cab9aHvJJiMem8mx1M8FoIcGNenNxP2BCRskeIw.jpeg"}
                  alt="image"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
              <div className="relative bg-foreground/10">
                <img
                  src="https://storage.googleapis.com/xxug-eoua-82rr.f2.xano.io/vault/MMQnrnaT/9BYSYtpO5n41elYpVImog4IcGe8/Ey09jw../Sh4uBBDA5WvNdbH7ETAWU9AZXhxU20J9N0AUwJn1uh0.jpeg"
                  alt="image"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right Column - One Empty + One Filled */}
            <div className="grid grid-rows-2 gap-2 h-80 md:h-[550px]">
              <div className="bg-foreground/10" />
              <div className="relative bg-foreground/10">
                <img
                  src="https://storage.googleapis.com/xxug-eoua-82rr.f2.xano.io/vault/MMQnrnaT/Q4wPv-mexrqZSr5cB2SWHM20ujE/9unyeQ../mugYPbfY0AbQvUSvOWmppqCYxVOuoC-FSDHvXQYVe4g.jpeg"
                  alt="image"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
          <div className="flex flex-row gap-4 font-semibold text-sm text-foreground/70 items-center divide-x divide-foreground/10">
            <span className="flex flex-row items-center gap-2 pr-4">
              <BedDouble size={18}/>
              <span>{property?.beds}</span>
            </span>
            <span className="flex flex-row items-center gap-2">
              <RulerDimensionLine size={18}/>
              <span>{property?.size}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="w-full font-medium space-y-8 md:space-y-16 lg:col-span-2 text-[13px]/relaxed text-foreground/80 max-w-4xl">            
              <div className="flex flex-col gap-2">
                <span>In the heart of the {property?.location}, discover this T3 located on the 13th floor You will be seduced by this apartment of 68m2, a few steps from the metro Convention and close to the famous Parc Georges Brassens for bucolic walks </span>
                <ul className="">
                  <li>- Wifi available</li>
                  <li>- Sheets included</li>
                  <li>- Towel not provided. A turnkey housing that adapts according to your schedule!</li>
                </ul>
              </div>

              <div className="flex flex-col items-start gap-4 md:gap-6">
                <h4 className="text-xl md:text-2xl font-bold text-primary">Rooms available</h4>
                <div className="grid grid-cols-1 w-full gap-2 md:gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2 w-full border border-foreground/5 rounded-b-lg">
                    <div className="bg-foreground/10 w-full h-64 md:h-[350px]">
                      <img src='https://storage.googleapis.com/xxug-eoua-82rr.f2.xano.io/vault/MMQnrnaT/TdcWftVvtMBIOEHKCQtkWYMlmeQ/sQvn7w../jQL8mAh6CrXoDs3krkIDNWTTs5FbNULOujMQTltk-W0.jpeg' alt="Image" className="object-cover w-full h-full"/>
                    </div>
                    <span className="font-semibold px-2 pb-2">Room 1</span>
                  </div>
                  <div className="flex flex-col gap-2 w-full border border-foreground/5 rounded-b-lg">
                    <div className="bg-foreground/10 w-full h-64 md:h-[350px]">
                      <img src="https://storage.googleapis.com/xxug-eoua-82rr.f2.xano.io/vault/MMQnrnaT/U8n69YotkFwEglvfCz732H0Rdu4/7t96Ug../EdiAhxM2qEKxwwOcSOZZES-UryVRPIciYz7IU5r7c-A.jpeg" alt="Image" className="object-cover w-full h-full" />
                    </div>
                    <span className="font-semibold px-2 pb-2">Room 2</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-4 md:gap-6">
                <h4 className="text-xl md:text-2xl font-bold text-primary">Benefits of housing</h4>
                <div className="flex flex-col gap-2">
                  <h4 className="text-base md:text-lg">Services</h4>
                  <div className="flex flex-wrap gap-4 md:gap-6">
                    <span className="flex flex-row gap-2 items-center">
                      <PawPrint size={18}/>
                      <span>Pet friendly</span>
                    </span>

                    <span className="flex flex-row gap-2 items-center">
                      <DoorOpen size={18}/>
                      <span>Connected doors</span>
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="text-base md:text-lg">Equipment</h4>
                  <div className="flex flex-wrap gap-4 md:gap-6">
                    <span className="flex flex-row gap-2 items-center">
                      <GlassWater size={18}/>
                      <span>Dishes</span>
                    </span>

                    <span className="flex flex-row gap-2 items-center">
                      <Heater size={18}/>
                      <span>Heating</span>
                    </span>

                    <span className="flex flex-row gap-2 items-center">
                      <WashingMachine size={18}/>
                      <span>Washine Machine</span>
                    </span>

                    <span className="flex flex-row gap-2 items-center">
                      <Dumbbell size={18}/>
                      <span>Gym</span>
                    </span>

                    <span className="flex flex-row gap-2 items-center">
                      <Coffee size={18}/>
                      <span>Coffee machine</span>
                    </span>

                    <span className="flex flex-row gap-2 items-center">
                      <Microwave size={18}/>
                      <span>Microwave</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-4 md:gap-6">
                <h4 className="text-xl md:text-2xl font-bold text-primary">The neighborhood</h4>
                <div className="flex flex-col gap-2 w-full">
                  <div className="bg-foreground/10 w-full h-64 md:h-[450px]"/>
                  <span className="">The America district, located in the 19th arrondissement of Paris, offers a dynamic and multicultural experience. Bordered by the Buttes-Chaumont park, it offers green spaces conducive to relaxation after work. The culinary diversity is highlighted with lively markets and varied restaurants along the rue de la Villette. The Parc de la Villette, with its cultural facilities, is a nearby leisure venue. Well served by public transport, the America district combines a lively atmosphere with practical accessibility, offering authentic immersion in Parisian life.</span>
                </div>              
              </div>

              <div className="flex flex-col items-start gap-4 md:gap-6">
                <h4 className="text-xl md:text-2xl font-bold text-primary">Reservation Policy</h4>
                <div className="flex flex-col gap-2 w-full">
                  <h4 className="text-base font-semibold md:text-lg">Rules</h4>
                  <span>This accommodation is rented per month for a minimum of 30 days. If you rent a private room in a shared apartment, only one person is allowed per room, additional accompanying persons are not allowed. If you rent a studio or a T2, then you have a private accommodation that can accommodate up to two people.</span>
                </div>  

                <div className="grid grid-cols-1 w-full md:grid-cols-2">
                  <div className="flex flex-col w-full">
                    <h4 className="text-base font-semibold md:text-lg">Arrival</h4>
                    <span className="font-semibold">Arrival time</span>
                    <span>from 17:00</span>
                  </div>  

                  <div className="flex flex-col w-full">
                    <h4 className="text-base font-semibold md:text-lg">Departure</h4>
                    <span className="font-semibold">Departure time</span>
                    <span>Before 10:00</span>
                  </div>  


                </div>

                <div className="flex flex-col gap-2 w-full">
                  <h4 className="text-base font-semibold md:text-lg">Modification of the reservation</h4>
                  <span>Reservations can be cancelled free of charge 30 days before the start date of the stay. If the stay is in progress, cancellation is possible under 30 days notice. Extensions of stays are done online, our teams are at your disposal for any additional questions.</span>
                </div>              
              </div>

              {/* Reviews Section */}
              <div className="flex flex-col items-start gap-4 md:gap-6">
                <h4 className="text-xl md:text-2xl font-bold text-primary">Guest Reviews</h4>

                <div className="flex flex-col gap-2 md:gap-4">
                  {reviews.filter((item) => item.status === 'published').map((review, idx) => 
                    <div key={idx} className="flex flex-col gap-4 w-full border border-foreground/5 p-5 bg-white">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                        <span className="font-semibold text-base text-primary">{review.guestName}</span>
                        <span className="text-sm text-foreground/50">{new Date(review.submittedAt).toLocaleDateString()}</span>
                      </div>

                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {review.publicReview}
                      </p>

                      <div className="flex flex-col gap-2 mt-2">
                        <span className="font-semibold text-sm text-foreground/70">Ratings</span>
                        <div className="flex flex-wrap gap-3 text-sm">
                          {review.reviewCategory.map((cat, id) => 
                            <div key={id} className="flex flex-row items-center gap-2">
                              <span className="text-foreground/60 capitalize">{cat.category.split('_').join(' ')}: </span>
                              <span className="font-semibold text-foreground">{cat.rating}/10</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>


            </div>

            {/* Sidebar */}
            <div className="w-full lg:col-span-1">
              <div className="lg:sticky lg:top-32">
                <div className="bg-white border border-foreground/5 p-6">
                  {/* Sidebar content */}
                  <h4 className="font-semibold text-primary text-lg md:text-xl">Summary</h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) 
      }
    </main>
  );
}