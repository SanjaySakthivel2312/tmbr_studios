"use client";

import React, { useRef, useState, useEffect } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

export interface ProjectCard {
  id: string;
  title: string;
  location: string;
  image: string;
  category: string;
  year: string;
  area: string;
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState("All");

  const projects: ProjectCard[] = [
    {
      id: "coimbatore-racecourse",
      title: "Race Course Teak Living Villa",
      location: "Coimbatore, Tamil Nadu",
      image: "/decors/teak-slat-atelier-lounge.jpg",
      category: "Heritage Villas",
      year: "2026",
      area: "4,800 sq ft",
    },
    {
      id: "nilgiris-highland",
      title: "Nilgiris Tea Country Manor & Decors",
      location: "Coonoor, Tamil Nadu",
      image: "/decors/mythical-yali-temple-sculpture.jpg",
      category: "Highland Manors",
      year: "2026",
      area: "5,200 sq ft",
    },
    {
      id: "chennai-boatclub",
      title: "Boat Club Modern Dravidian Penthouse",
      location: "Chennai, Tamil Nadu",
      image: "/decors/luxury-master-teak-bed.jpg",
      category: "Luxury Penthouses",
      year: "2025",
      area: "4,400 sq ft",
    },
    {
      id: "bengaluru-indiranagar",
      title: "Indiranagar Courtyard Living Sanctuary",
      location: "Bengaluru, Karnataka",
      image: "/decors/teak-woven-living-suite.jpg",
      category: "Courtyard Homes",
      year: "2026",
      area: "3,800 sq ft",
    },
    {
      id: "kochi-waterfront",
      title: "Malabar Rosewood & Terracotta Haven",
      location: "Kochi, Kerala",
      image: "/decors/mirrored-elephant-pair-panels.jpg",
      category: "Heritage Villas",
      year: "2026",
      area: "3,600 sq ft",
    },
    {
      id: "madurai-heritage",
      title: "Temple City Brass & Athangudi Bungalow",
      location: "Madurai, Tamil Nadu",
      image: "/decors/seven-horses-surya-relief.jpg",
      category: "Courtyard Homes",
      year: "2025",
      area: "4,100 sq ft",
    },
  ];

  const categories = ["All", "Heritage Villas", "Courtyard Homes", "Luxury Penthouses", "Highland Manors"];

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  const scrollSlider = (direction: "left" | "right") => {
    if (sliderRef.current) {
      const scrollAmount = direction === "left" ? -380 : 380;
      sliderRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".project-card-anim",
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [activeCategory]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative w-full bg-[#F3F0E8] text-[#08090B] py-24 sm:py-32 border-t border-[#85887C]/20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Header - Matching Reference Design ("Elevating Everyday Living Through Design") */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#85887C] font-mono">
              Selected Works
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#08090B] mt-2 leading-[1.15]">
              Elevating Everyday{" "}
              <span className="font-serif italic font-light text-[#85887C]">
                Living Through Design
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollSlider("left")}
                className="size-10 rounded-full border border-[#85887C]/30 flex items-center justify-center text-[#08090B] transition-all hover:bg-[#08090B] hover:text-[#F3F0E8] cursor-pointer"
                aria-label="Previous project"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollSlider("right")}
                className="size-10 rounded-full border border-[#85887C]/30 flex items-center justify-center text-[#08090B] transition-all hover:bg-[#08090B] hover:text-[#F3F0E8] cursor-pointer"
                aria-label="Next project"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>

            <a
              href="#portfolio"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-mono text-[#434341] hover:text-[#08090B] transition-colors"
            >
              <span>View Projects</span>
              <ArrowUpRight className="size-3.5 text-[#85887C]" />
            </a>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-mono tracking-wider transition-all cursor-pointer whitespace-nowrap",
                activeCategory === cat
                  ? "bg-[#08090B] text-[#F3F0E8] font-semibold shadow-md"
                  : "bg-[#D7CFC0]/60 text-[#434341] hover:bg-[#D7CFC0] hover:text-[#08090B] border border-[#85887C]/20"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Horizontal Project Gallery */}
        <div
          ref={sliderRef}
          className="flex gap-6 overflow-x-auto pb-8 pt-2 scroll-smooth no-scrollbar snap-x snap-mandatory"
        >
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="project-card-anim shrink-0 w-[280px] sm:w-[320px] md:w-[360px] snap-start group cursor-pointer"
            >
              {/* Project Image Card */}
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#D7CFC0] border border-[#85887C]/30 transition-all duration-500 group-hover:border-[#08090B]/50 group-hover:shadow-2xl">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/90 via-[#08090B]/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                {/* Top badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs">
                  <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-[#08090B]/70 backdrop-blur-md border border-[#85887C]/30 text-[#F3F0E8]">
                    {project.category}
                  </span>
                  <div className="size-8 rounded-full bg-[#08090B]/70 backdrop-blur-md border border-[#85887C]/30 flex items-center justify-center text-[#F3F0E8] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#F3F0E8] group-hover:text-[#08090B]">
                    <ArrowUpRight className="size-3.5" />
                  </div>
                </div>

                {/* Bottom Metadata Matching Reference Card Typography */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center gap-1.5 text-[#BDB9A7] text-xs font-mono mb-1">
                    <MapPin className="size-3 text-[#85887C]" />
                    <span>{project.location}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-medium text-[#F3F0E8] tracking-tight leading-snug group-hover:text-[#BDB9A7] transition-colors">
                    {project.title}
                  </h3>
                  <div className="flex items-center gap-4 text-[11px] text-[#D7CFC0] font-mono mt-2 pt-2 border-t border-[#85887C]/30">
                    <span>{project.area}</span>
                    <span>•</span>
                    <span>Completed {project.year}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectsSection;
