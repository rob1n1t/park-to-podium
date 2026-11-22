import { describe, expect, it } from 'vitest'
import {
    buildNextHole,
    HOLE_CONSTRUCTION_COST,
    DEFAULT_GREENFEE,
    calculateHourlyVisitors,
    calculateHourlyGreenfeeIncome,
    MINIMUM_HOLES_FOR_VISITORS,
    type Park,
    type Hole,
    type Course,
} from './park'

function createHoles(count: number): Hole[] {
    return Array.from(
        { length: count },
        (_, index) => {
            const holeNumber = index + 1

            return {
                id: `hole-${holeNumber}`,
                name: `Hole ${holeNumber}`,
                kind: 'hole',
            }
        },
    )
}

describe('buildNextHole', () => {
    it('builds Hole 1 on an empty course', () => {
        const park: Park = {
            course: {
                holes: [],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: HOLE_CONSTRUCTION_COST,
        }

        const result = buildNextHole(park)

        expect(result.course.holes).toHaveLength(1)
        expect(result.course.holes[0]).toEqual({
            id: 'hole-1',
            name: 'Hole 1',
            kind: 'hole',
        })
    })

    it('builds the next numbered hole', () => {
        const park: Park = {
            course: {
                holes: [
                    {
                        id: 'hole-1',
                        name: 'Hole 1',
                        kind: 'hole',
                    },
                ],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: HOLE_CONSTRUCTION_COST,
        }
        const result = buildNextHole(park)
        expect(result.course.holes).toHaveLength(2)
        expect(result.course.holes[1]).toEqual({
            id: 'hole-2',
            name: 'Hole 2',
            kind: 'hole',
        })
    })

    it('does not build beyond course capacity', () => {
        let park: Park = {
            course: {
                holes: [],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: HOLE_CONSTRUCTION_COST * 10,
        }

        for (let index = 0; index < 10; index += 1) {
            park = buildNextHole(park)
        }

        expect(park.course.holes).toHaveLength(9)
        expect(park.course.holes.map((hole) => hole.id)).toEqual([
            'hole-1',
            'hole-2',
            'hole-3',
            'hole-4',
            'hole-5',
            'hole-6',
            'hole-7',
            'hole-8',
            'hole-9',
        ])
        expect(park.birdieBucks).toBe(HOLE_CONSTRUCTION_COST)
    })

    it('does not mutate the original park', () => {
        const park: Park = {
            course: {
                holes: [],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: HOLE_CONSTRUCTION_COST,
        }

        const result = buildNextHole(park)

        expect(park.course.holes).toHaveLength(0)
        expect(result.course.holes).toHaveLength(1)
        expect(result).not.toBe(park)
        expect(result.course).not.toBe(park.course)
        expect(result.course.holes).not.toBe(park.course.holes)
    })

    it('deducts the construction cost when building a hole', () => {
        const park: Park = {
            course: {
                holes: [],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: HOLE_CONSTRUCTION_COST,
        }

        const result = buildNextHole(park)
        expect(result.birdieBucks).toBe(0)
        expect(park.birdieBucks).toBe(HOLE_CONSTRUCTION_COST)
    })

    it('does not build when Birdie Bucks are insufficient', () => {
        const park: Park = {
            course: {
                holes: [],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: HOLE_CONSTRUCTION_COST - 1,
        }

        const result = buildNextHole(park)
        expect(result).toBe(park)
        expect(result.course.holes).toHaveLength(0)
        expect(result.birdieBucks).toBe(HOLE_CONSTRUCTION_COST - 1)
    })
})

describe('calculateHourlyVisitors', () => {
    it('returns zero visitors for an incomplete course', () => {
        const course: Course = {
            holes: createHoles(MINIMUM_HOLES_FOR_VISITORS - 1),
            capacity: 9,
            greenfee: DEFAULT_GREENFEE,
        }

        const result = calculateHourlyVisitors(course)
        expect(result).toBe(0)
    })

    it('returns 18 visitors per hour for a complete 9 hole course', () => {
        const course: Course = {
            holes: createHoles(MINIMUM_HOLES_FOR_VISITORS),
            capacity: 9,
            greenfee: DEFAULT_GREENFEE,
        }

        const result = calculateHourlyVisitors(course)
        expect(result).toBe(18)
    })
})

describe('calculateHourlyGreenfeeIncome', () => {
    it('returns 900 BB per hour for a complete 9 hole course', () => {
        const course: Course = {
            holes: createHoles(MINIMUM_HOLES_FOR_VISITORS),
            capacity: 9,
            greenfee: DEFAULT_GREENFEE,
        }

        const result = calculateHourlyGreenfeeIncome(course)
        expect(result).toBe(900)
    })

    it('returns 0 BB per hour for an incomplete course', () => {
        const course: Course = {
            holes: createHoles(MINIMUM_HOLES_FOR_VISITORS - 1),
            capacity: 9,
            greenfee: DEFAULT_GREENFEE,
        }

        const result = calculateHourlyGreenfeeIncome(course)
        expect(result).toBe(0)
    })
})
