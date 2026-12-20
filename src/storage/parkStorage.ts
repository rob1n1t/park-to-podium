import { type Hole, type Park, type Course, type Facility } from '../domain/park'

const PARK_SAVE_KEY = 'park-to-podium-save'

type ParkSave = {
    version: 1
    park: Park
}

type ParkLoadResult =
    | { status: 'loaded'; park: Park }
    | { status: 'invalid' }
    | { status: 'unsupported-version'}

type StoredParkLoadResult =
    | ParkLoadResult
    | { status: 'missing' }
    | { status: 'storage-error' }

export function serializePark(park: Park): string {
    const save: ParkSave = {
        version: 1,
        park: park,
    }
    return JSON.stringify(save)
}

export function loadPark(): StoredParkLoadResult {
    try {
        const result = localStorage.getItem(PARK_SAVE_KEY)
        if(result === null){
            return { status: 'missing' }
        }
        return deserializePark(result)
    }
    catch {
        return { status: 'storage-error' }
    }
}

export function savePark(park: Park) {
    try {
        const text = serializePark(park)
        localStorage.setItem(PARK_SAVE_KEY, text)
        return { status: 'saved' }
    }
    catch {
        return { status: 'storage-error' }
    }

}

function isRecord(value: unknown): value is Record<string, unknown> {
    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value))
}

function isValidCurrencyAmount(value: unknown): value is number {
    return (
        typeof value === 'number' &&
        Number.isSafeInteger(value) &&
        value >= 0
    )
}

function isPark(value: unknown): value is Park {
    if (!isRecord(value)) {
        return false
    }

    if (!isValidCurrencyAmount(value.birdieBucks)) {
        return false
    }

    if(!isCourse(value.course)){
        return false
    }

    return Array.isArray(value.facilities) && value.facilities.every(isFacility)
}

function isHole(value: unknown): value is Hole {
    if (!isRecord(value)) {
        return false
    }

    return (
        typeof value.id === 'string' && value.id.trim().length > 0 &&
        typeof value.name === 'string' && value.name.trim().length > 0 &&
        value.kind === 'hole'
    )
}

function isFacility(value: unknown): value is Facility {
    if (!isRecord(value)){
        return false
    }

    return (
        typeof value.id === 'string' && value.id.trim().length > 0 &&
        typeof value.name === 'string' && value.name.trim().length > 0 &&
        value.kind === 'facility'
    )
}

function isCourse(value: unknown): value is Course {
    if (!isRecord(value)) {
        return false
    }

    if (!Array.isArray(value.holes) || !value.holes.every(isHole)) {
        return false
    }

    if (value.capacity !== 9 && value.capacity !== 18) {
        return false
    }

    return (
        value.holes.length <= value.capacity &&
        isValidCurrencyAmount(value.greenfee)
    )
}

export function deserializePark(text: string): ParkLoadResult {
    try {
        const parsed: unknown = JSON.parse(text)

        if(!isRecord(parsed)) {
            return {status: 'invalid'}
        }

        if (!('version' in parsed) || !Number.isInteger(parsed.version)) {
            return { status: 'invalid'}
        }

        if (parsed.version !== 1){
            return { status: 'unsupported-version'}
        }

        if (!('park' in parsed)) {
            return { status: 'invalid' }
        }

        const park = parsed.park

        if (!isPark(park)) {
            return { status: 'invalid' }
        }

        return { status: 'loaded', park}
    }
    catch {
        return { status: 'invalid' }
    }
}
