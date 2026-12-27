"use client"

import { useState, type FormEvent, type KeyboardEvent } from "react"
import Image from "next/image"
import { CircleCheck, CircleX, Clock, LoaderCircle, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

type Status = "standby" | "processing" | "error" | "timeout" | "empty_input" | "success"

const MAX_LENGTH = 1000

const EXAMPLES = [
    "The staff were kind and the food came out fast.",
    "The package arrived on Tuesday.",
    "I waited an hour and nobody answered.",
]

export default function HomePage() {
    const [text, setText] = useState("")
    const [status, setStatus] = useState<Status>("standby")

    const [result, setResult] = useState<{ text: string; sentiment: string; score: number } | null>(null)

    const canSubmit = text.trim().length > 0

    function updateText(value: string) {
        setText(value)
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
        }
    }

    // "standby" | "processing" | "error" | "timeout" | "empty_input" | "success"
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (text.trim() === "") {
            setStatus("empty_input")
            return
        }
        else {
            setStatus("processing")
        }

        try {
            const res = await fetch(`/api/sentiment?text=${encodeURIComponent(text)}`, {
                method: "GET",
            })

            if (res.ok) {
                const data = await res.json()
                setResult(data)
                setStatus("success")
            }
            else if (res.status === 408) {
                setStatus("timeout")
                setResult(null)
            }
            else {
                setStatus("error")
                setResult(null)
            }
        }
        catch {
            // handle network errors or other unexpected issues
            setStatus("error")
            setResult(null)
        }
    }

    return (
        <div className="mx-auto w-full max-w-2xl px-5 py-6 sm:py-8">
            <header className="flex items-center gap-2">
                <Image src="/icon.png" alt="" width={40} height={40} />
                <span className="text-lg font-semibold">Inspect</span>
            </header>

            <main className="pt-12 pb-16 sm:pt-20">
                <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    What&apos;s the mood of your text?
                </h1>
                <p className="mt-3 text-muted-foreground">
                    Paste a review, message or comment to see if it reads as positive, neutral or negative.
                </p>

                <form onSubmit={handleSubmit} className="mt-8">
                    <label htmlFor="text" className="text-sm font-medium">
                        Your text
                    </label>
                    <Textarea
                        id="text"
                        value={text}
                        onChange={(event) => updateText(event.target.value)}
                        onKeyDown={handleKeyDown}
                        maxLength={MAX_LENGTH}
                        placeholder="Type or paste something"
                        aria-describedby="text-count"
                        className="mt-2 max-h-96 min-h-40 resize-none rounded-xl p-4 text-base md:text-base"
                    />
                    <div className="mt-3 flex items-center gap-2">
                        <p id="text-count" className="mr-auto text-sm text-muted-foreground tabular-nums">
                            {text.length} / {MAX_LENGTH}
                        </p>
                        {text && (
                            <Button type="button" variant="ghost" className="h-10 px-4"
                                onClick={() => {
                                    updateText("");
                                    setStatus("standby");
                                }}>
                                Clear
                            </Button>
                        )}
                        <Button
                            type="submit"
                            disabled={!canSubmit}
                            className="h-10 bg-[#5EA2FF] px-5 text-[#14161A] hover:bg-[#5EA2FF]/85"
                        >
                            Check sentiment
                        </Button>
                    </div>
                </form>

                {/* result area */}
                {status !== "standby" ? (
                    <div className="py-3">
                        {status === "processing" ? (
                            <div className="flex items-center gap-3 rounded-xl border border-[#5EA2FF]/30 bg-[#5EA2FF]/10 p-4 text-[#5EA2FF]">
                                <LoaderCircle className="shrink-0 animate-spin" />
                            </div>
                        ) : status === "error" ? (
                            <div className="flex items-center gap-3 rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-rose-400">
                                <CircleX className="shrink-0" />
                                <p>Something went wrong, please try again</p>
                                <p>{result?.text}</p>
                            </div>
                        ) : status === "timeout" ? (
                            <div className="flex items-center gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-amber-400">
                                <Clock className="shrink-0" />
                                <p>408: Request timed out, please try again</p>
                            </div>
                        ) : status === "empty_input" ? (
                            <div className="flex items-center gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-amber-400">
                                <TriangleAlert className="shrink-0" />
                                <p>Empty input, please fill in the text area</p>
                            </div>
                        ) : status === "success" ? (
                            <div className="flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-emerald-400">
                                <CircleCheck className="shrink-0" />
                                <p>200: Success</p>
                                <p className={`ml-auto font-bold capitalize ${result?.sentiment === "positive" ? "text-emerald-400"
                                        : result?.sentiment === "negative" ? "text-rose-400"
                                            : "text-amber-400"
                                    }`}>
                                    {result?.sentiment} {Math.round((result?.score ?? 0) * 100)}%
                                </p>
                            </div>
                        ) : null}
                    </div>
                ) : (
                    <div className="py-3" />
                )}

                {!text && (
                    <section>
                        <h2 className="text-sm text-muted-foreground">Or try an example</h2>
                        <ul className="mt-2 divide-y divide-border">
                            {EXAMPLES.map((example) => (
                                <li key={example}>
                                    <button
                                        type="button"
                                        onClick={() => updateText(example)}
                                        className="w-full rounded-md py-3 text-left transition-colors outline-none hover:text-[#5EA2FF] focus-visible:ring-3 focus-visible:ring-ring/50"
                                    >
                                        {example}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </main>
        </div>
    )
}
