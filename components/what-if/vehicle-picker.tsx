"use client"

import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Vehicle } from "@/lib/types"

export function VehiclePicker({ fleet, currentId }: { fleet: Vehicle[]; currentId: string }) {
  const router = useRouter()

  return (
    <Select
      value={currentId}
      onValueChange={(value) => {
        if (value) router.push(`/what-if?vehicle=${value}`)
      }}
    >
      <SelectTrigger aria-label="Select vehicle" className="w-56 font-mono">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {fleet.map((v) => (
            <SelectItem key={v.id} value={v.id} className="font-mono">
              {v.id}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
