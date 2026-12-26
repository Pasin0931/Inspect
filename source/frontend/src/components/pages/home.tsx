"use client"

import { useState, useEffect } from "react"
import Image from "next/image"

export default function HomePage() {
    return (
        <div>
            <div className="flex flex-row items-center gap-1">
                <Image
                    src="/icon.png"
                    alt="Inspect logo"
                    width={40}
                    height={40}
                />
                <h1>Inspect</h1>
            </div>
        </div>
    )
}