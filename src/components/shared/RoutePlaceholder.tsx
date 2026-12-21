import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import { Badge, Button, Card, CardContent } from '@/components/ui';

interface RoutePlaceholderProps {
  title: string;
  description: string;
  layoutLabel: string;
  badgeText?: string;
}

export function RoutePlaceholder({
  title,
  description,
  layoutLabel,
  badgeText = 'Layout Ready',
}: RoutePlaceholderProps) {
  return (
    <div className="gb-container py-14 sm:py-20">
      <Card className="mx-auto max-w-2xl overflow-hidden border-border-subtle bg-white">
        <CardContent className="p-8 sm:p-10">
          <Badge variant="soft" className="mb-4">
            <Layers className="h-3.5 w-3.5" />
            {badgeText} · {layoutLabel}
          </Badge>
          <h1 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-deep-green sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-ink sm:text-base">{description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/design-system">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>
                View Design System
              </Button>
            </Link>
            <Link to="/shop">
              <Button variant="outline">Browse Shop Route</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
