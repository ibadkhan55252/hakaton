import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ProgressPhotoGrid({ entries, onSelect, selectedId }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {entries.map((entry) => (
        <Card
          key={entry._id}
          className={`cursor-pointer transition-all ${
            selectedId === entry._id ? "ring-2 ring-primary" : ""
          }`}
          onClick={() => onSelect(entry)}
        >
          <CardContent className="p-4">
            {entry.photoAssetIds?.[0] ? (
              <div className="aspect-square overflow-hidden rounded-lg mb-3 bg-muted">
                {/* Data-URL images (base64 in MongoDB) — next/image cannot optimize them. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={entry.photoAssetIds[0]}
                  alt={`Progress for ${entry.weekOf}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-square rounded-lg mb-3 bg-muted flex items-center justify-center">
                <span className="text-muted-foreground">No photo</span>
              </div>
            )}

            <div className="space-y-2">
              <p className="font-semibold">
                Week of {new Date(entry.weekOf).toLocaleDateString()}
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{entry.weightKg} kg</Badge>
                {entry.photoAssetIds?.length > 1 && (
                  <Badge variant="secondary">{entry.photoAssetIds.length} photos</Badge>
                )}
              </div>
              {entry.aiInsights?.summary && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {entry.aiInsights.summary}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
