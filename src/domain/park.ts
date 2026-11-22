export type Hole = {
  id: string
  name: string
  kind: 'hole'
}

export type Facility = {
  id: string
  name: string
  kind: 'facility'
}

export type ParkItem = Hole | Facility

export type Course = {
  holes: Hole[]
  capacity: 9 | 18
  greenfee: number
}

export type Park = {
  course: Course
  facilities: Facility[]
  birdieBucks: number
}

export const HOLE_CONSTRUCTION_COST = 1000
export const DEFAULT_GREENFEE = 50
export const MINIMUM_HOLES_FOR_VISITORS = 9
export const VISITORS_PER_HOLE_PER_HOUR = 2

export function buildNextHole(currentPark: Park): Park {
  if (
    currentPark.course.holes.length >= currentPark.course.capacity ||
    currentPark.birdieBucks < HOLE_CONSTRUCTION_COST
  ) {
    return currentPark
  }
  const nextHoleNumber = currentPark.course.holes.length + 1

  const nextHole: Hole = {
    id: `hole-${nextHoleNumber}`,
    name: `Hole ${nextHoleNumber}`,
    kind: 'hole',
  }

  return {
    ...currentPark,
    birdieBucks: currentPark.birdieBucks - HOLE_CONSTRUCTION_COST,
    course: {
      ...currentPark.course,
      holes: [...currentPark.course.holes, nextHole],
    },
  }
}

export function calculateHourlyVisitors(course: Course): number {
  if (course.holes.length < MINIMUM_HOLES_FOR_VISITORS) {
    return 0
  }

  return course.holes.length * VISITORS_PER_HOLE_PER_HOUR
}

export function calculateHourlyGreenfeeIncome(course: Course): number {
  return calculateHourlyVisitors(course) * course.greenfee
}
