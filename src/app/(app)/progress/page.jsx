"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Upload, Zap } from "lucide-react";
import { ProgressPhotoGrid } from "@/components/progress-photo-grid";
import { ComparisonSlider } from "@/components/comparison-slider";

export default function ProgressPage() {
  const router = useRouter();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/progress");
        if (!res.ok) throw new Error("Failed to fetch progress");
        const data = await res.json();
        if (!cancelled) setEntries(data.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handlePhotoUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const res = await fetch("/api/progress", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setEntries([data.data, ...entries]);
      setSelectedEntry(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Progress Tracking</h1>
        <p className="mt-2 text-muted-foreground">
          Track your transformation with weekly photos and AI insights
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Upload Progress Photos</CardTitle>
          <CardDescription>Add photos for this week&apos;s progress entry</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="rounded-lg border-2 border-dashed border-muted-foreground/25 p-8">
              <label className="flex flex-col items-center justify-center gap-2 cursor-pointer">
                <Upload className="h-8 w-8 text-muted-foreground" />
                <span className="font-medium">Click to upload photos</span>
                <span className="text-sm text-muted-foreground">or drag and drop</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <Button disabled={uploading} className="h-11 px-6 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md transition-all duration-200 font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">
                {uploading ? "Uploading..." : "Upload Photos"}
              </Button>
              <Button variant="outline" className="h-11 px-6 font-semibold">
                Take Selfie
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {entries.length > 0 && (
        <Tabs defaultValue="timeline" className="w-full">
          <TabsList>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="comparison">Before & After</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="space-y-4">
            <ProgressPhotoGrid
              entries={entries}
              onSelect={setSelectedEntry}
              selectedId={selectedEntry?._id}
            />
          </TabsContent>

          <TabsContent value="comparison" className="space-y-4">
            {entries.length > 1 && selectedEntry ? (
              <Card>
                <CardContent className="pt-6">
                  <ComparisonSlider
                    before={entries[entries.length - 1]?.photoAssetIds?.[0]}
                    after={selectedEntry.photoAssetIds?.[0]}
                  />
                </CardContent>
              </Card>
            ) : (
              <Alert>
                <AlertDescription>
                  You need at least 2 progress entries to compare before and after
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            {selectedEntry?.aiInsights ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    AI Insights for Week of {new Date(selectedEntry.weekOf).toLocaleDateString()}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedEntry.aiInsights.summary && (
                    <div>
                      <h3 className="font-semibold mb-2">Summary</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedEntry.aiInsights.summary}
                      </p>
                    </div>
                  )}

                  {selectedEntry.aiInsights.changes?.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Notable Changes</h3>
                      <ul className="space-y-1 text-sm">
                        {selectedEntry.aiInsights.changes.map((change, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Badge variant="outline" className="mt-0.5">
                              ✓
                            </Badge>
                            {change}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedEntry.aiInsights.suggestions?.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Suggestions</h3>
                      <ul className="space-y-1 text-sm">
                        {selectedEntry.aiInsights.suggestions.map((suggestion, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Badge variant="outline" className="mt-0.5">
                              💡
                            </Badge>
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Alert>
                <AlertDescription>
                  No AI insights yet. Upload photos to generate insights
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
