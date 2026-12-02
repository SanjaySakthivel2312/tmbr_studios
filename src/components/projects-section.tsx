"use client";

import React, { useRef, useState, useEffect } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { TextReveal } from "@/components/motion/text-reveal";
import { ParallaxImage } from "@/components/motion/parallax";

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
      className="relative w-full bg-ivory text-ink py-24 sm:py-32 border-t border-brass/20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Header - Matching Reference Design ("Elevating Everyday Living Through Design") */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-brass-deep font-mono">
              Selected Works
            </span>
            <TextReveal
              as="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-ink mt-2 leading-[1.15]"
            >
              Elevating Everyday{" "}
              <span className="font-serif italic font-light text-terracotta">
                Living Through Design
              </span>
            </TextReveal>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollSlider("left")}
                className="size-10 rounded-full border border-brass/30 flex items-center justify-center text-ink transition-all hover:bg-teak hover:border-teak hover:text-ivory cursor-pointer"
                aria-label="Previous project"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollSlider("right")}
                className="size-10 rounded-full border border-brass/30 flex items-center justify-center text-ink transition-all hover:bg-teak hover:border-teak hover:text-ivory cursor-pointer"
                aria-label="Next project"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>

            <a
              href="#portfolio"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-mono text-umber hover:text-ink transition-colors"
            >
              <span>View Projects</span>
              <ArrowUpRight className="size-3.5 text-brass-deep" />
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
                  ? "bg-teak text-ivory font-semibold shadow-md"
                  : "bg-linen/60 text-umber hover:bg-linen hover:text-ink border border-brass/20"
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
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-linen border border-brass/30 transition-all duration-500 group-hover:border-teak/50 group-hover:shadow-2xl">
                <ParallaxImage overscan={10}>
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                </ParallaxImage>

                <div className="absolute inset-0 bg-gradient-to-t from-smoke/90 via-smoke/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                {/* Top badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs">
                  <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-smoke/70 backdrop-blur-md border border-brass/30 text-ivory">
                    {project.category}
                  </span>
                  <div className="size-8 rounded-full bg-smoke/70 backdrop-blur-md border border-brass/30 flex items-center justify-center text-ivory transition-transform duration-300 group-hover:scale-110 group-hover:bg-ivory group-hover:text-ink">
                    <ArrowUpRight className="size-3.5" />
                  </div>
                </div>

                {/* Bottom Metadata Matching Reference Card Typography */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center gap-1.5 text-linen text-xs font-mono mb-1">
                    <MapPin className="size-3 text-brass-light" />
                    <span>{project.location}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-medium text-ivory tracking-tight leading-snug group-hover:text-brass-light transition-colors">
                    {project.title}
                  </h3>
                  <div className="flex items-center gap-4 text-[11px] text-linen/80 font-mono mt-2 pt-2 border-t border-brass/30">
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
