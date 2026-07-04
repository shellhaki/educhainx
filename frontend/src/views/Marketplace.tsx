"use client";

import React from 'react';
import {
  Search,
  Filter,
  Star,
  Users,
  ShoppingCart,
  ChevronDown
} from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '@/components/educhain/layout';
import { NFTTypePill, VerifiedStudentBadge, Skeleton } from '@/components/educhain/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { listCourses, type Course } from '@/lib/api';

// The Go API returns title/description/price_lamports/token_type. Fields the backend
// doesn't carry (instructor, rating, students, category, image) are presentational
// placeholders derived from the course id.
type DisplayCourse = {
  id: string;
  title: string;
  instructor: string;
  rating: number;
  students: string;
  price: number;
  type: 'NFT' | 'SFT';
  category: string;
  image: string;
};

function toDisplay(c: Course): DisplayCourse {
  return {
    id: c.id,
    title: c.title,
    instructor: 'EduChain Instructor',
    rating: 4.8,
    students: '—',
    price: c.price_lamports / 1_000_000_000,
    type: (c.token_type?.toUpperCase() as 'NFT' | 'SFT') ?? 'SFT',
    category: 'Course',
    image: `https://picsum.photos/seed/${encodeURIComponent(c.id)}/400/250`,
  };
}

/** Course marketplace with search, filtering, and on-chain enrollment. */
export const Marketplace = () => {
  const [courses, setCourses] = React.useState<DisplayCourse[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    let active = true;
    listCourses()
      .then((res) => {
        if (!active) return;
        setCourses((res.courses ?? []).map(toDisplay));
      })
      .catch(() => {
        if (active) setError('Could not reach the course registry — is the Go API running on :8080?');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const visible = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold">Course Marketplace</h1>
            <p className="text-sm sm:text-base text-muted-foreground">Expand your knowledge with blockchain-verified academic content.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" className="border-border gap-2">
              <Filter size={16} /> Filters
            </Button>
            <Button variant="outline" className="border-border gap-2">
              <span className="sm:hidden">Sort</span><span className="hidden sm:inline">Sort by: Recommended</span> <ChevronDown size={16} />
            </Button>
          </div>
        </div>

        {/* Search & Categories */}
        <div className="space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="Search for courses, instructors, or institutions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-14 pl-12 bg-card border-border text-sm sm:text-lg placeholder:text-xs sm:placeholder:text-sm placeholder:truncate focus:ring-primary/50"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {["All Categories", "Blockchain", "Web Dev", "Security", "Policy", "Data Science", "Mobile", "UI/UX"].map((cat, i) => (
              <Badge
                key={cat}
                variant={i === 0 ? "default" : "outline"}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[12px] font-medium cursor-pointer transition-colors",
                  i === 0 ? "bg-primary hover:bg-primary/90" : "bg-card border-border hover:border-primary/50"
                )}
              >
                {cat}
              </Badge>
            ))}
          </div>
        </div>

        {/* States */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-lg overflow-hidden">
                <Skeleton className="h-48 w-full rounded-none" />
                <div className="p-6 space-y-4">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <div className="flex justify-between pt-4">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-8 w-24" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="py-24 text-center text-muted-foreground">{error}</div>
        )}

        {!loading && !error && visible.length === 0 && (
          <div className="py-24 text-center text-muted-foreground">
            No courses found. {courses.length === 0 && 'The catalog is empty — create one via the instructor console or POST /courses.'}
          </div>
        )}

        {/* Course Grid */}
        {!loading && !error && visible.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visible.map((course) => (
              <div key={course.id} className="bg-card border border-border rounded-lg overflow-hidden card-hover group">
                <div className="h-48 relative overflow-hidden">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <NFTTypePill type={course.type} />
                    <Badge className="bg-background/80 backdrop-blur-sm text-foreground border-white/10 text-[10px] font-bold">
                      {course.category}
                    </Badge>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg leading-tight line-clamp-2 min-h-[56px] group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] text-muted-foreground">{course.instructor}</span>
                      <VerifiedStudentBadge className="scale-90" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[12px] text-muted-foreground pb-4 border-b border-border">
                    <div className="flex items-center gap-1 text-warning">
                      <Star size={14} fill="currentColor" />
                      <span className="font-bold text-foreground">{course.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users size={14} />
                      <span>{course.students} students</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1.5">
                      <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-4 h-4" alt="SOL" />
                      <span className="font-bold text-lg">{course.price} SOL</span>
                      <span className="text-[12px] text-muted-foreground ml-1">(${(course.price * 145).toFixed(2)})</span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => toast.info('On-chain enrollment is coming soon.')}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Enroll <ShoppingCart className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};
