"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input, Label, Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { logInstagramPost } from "@/actions/instagram";
import { CONTENT_PILLARS, type Pillar } from "@/lib/instagram";

export function PostForm() {
  const [type, setType] = useState<"post" | "story">("post");
  const [pillar, setPillar] = useState<Pillar>("fitness");
  const [likes, setLikes] = useState("");
  const [profileVisits, setProfileVisits] = useState("");
  const [followers, setFollowers] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await logInstagramPost({
        type, pillar,
        likes: likes ? Number(likes) : undefined,
        profileVisits: profileVisits ? Number(profileVisits) : undefined,
        followerCountSnapshot: followers ? Number(followers) : undefined,
      });
      setLikes(""); setProfileVisits(""); setFollowers("");
      toast.success(`${type === "post" ? "Post" : "Story"} logged`);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Type</Label>
          <Select value={type} onChange={(e) => setType(e.target.value as any)}>
            <option value="post">Post</option>
            <option value="story">Story</option>
          </Select>
        </div>
        <div>
          <Label>Pillar</Label>
          <Select value={pillar} onChange={(e) => setPillar(e.target.value as Pillar)}>
            {CONTENT_PILLARS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label htmlFor="likes">Likes</Label>
          <Input id="likes" inputMode="numeric" value={likes} onChange={(e) => setLikes(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="visits">Profile visits</Label>
          <Input id="visits" inputMode="numeric" value={profileVisits} onChange={(e) => setProfileVisits(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="followers">Followers</Label>
          <Input id="followers" inputMode="numeric" value={followers} onChange={(e) => setFollowers(e.target.value)} />
        </div>
      </div>
      <Button type="submit" loading={pending} className="w-full">Log {type}</Button>
    </form>
  );
}
