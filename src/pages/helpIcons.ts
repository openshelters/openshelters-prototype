import {
  Cat,
  Dog,
  DoorOpen,
  HeartHandshake,
  HeartPulse,
  OctagonAlert,
  SprayCan,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

export const emergencyIcons = {
  bite: OctagonAlert,
  escape: DoorOpen,
  ill: HeartPulse,
}

const categoryIcons: Record<string, LucideIcon> = {
  cats: Cat,
  cleaning: SprayCan,
  dogs: Dog,
  food: Utensils,
}

/** The shelter can also have its own categories: they get a general icon. */
export const getCategoryIcon = (categoryId: string) =>
  categoryIcons[categoryId] ?? HeartHandshake
