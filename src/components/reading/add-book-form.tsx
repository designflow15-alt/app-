"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input, Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { addBook } from "@/actions/reading";
import { SUGGESTED_BOOKS } from "@/lib/books";
import { Plus } from "lucide-react";

export function AddBookForm() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    startTransition(async () => {
      await addBook({ title: title.trim(), author: author.trim() || undefined });
      setTitle("");
      setAuthor("");
      setOpen(false);
      toast.success("Book added");
    });
  }

  function addSuggested(book: (typeof SUGGESTED_BOOKS)[number]) {
    startTransition(async () => {
      await addBook({ title: book.title, author: book.author, category: book.category });
      toast.success(`${book.title} added`);
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-400">Suggested books</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {SUGGESTED_BOOKS.map((b) => (
            <button
              key={b.title}
              onClick={() => addSuggested(b)}
              disabled={pending}
              className="flex items-center justify-between rounded-xl border border-ink-100 px-3 py-2.5 text-left text-sm hover:border-accent dark:border-ink-700"
            >
              <span>
                <span className="block font-medium">{b.title}</span>
                <span className="text-xs text-ink-400">{b.author} · {b.category}</span>
              </span>
              <Plus size={16} className="shrink-0 text-accent" />
            </button>
          ))}
        </div>
      </div>

      {open ? (
        <form onSubmit={submit} className="space-y-3 rounded-xl border border-ink-100 p-3 dark:border-ink-700">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="author">Author (optional)</Label>
            <Input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" loading={pending}>Add book</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add your own book
        </Button>
      )}
    </div>
  );
}
