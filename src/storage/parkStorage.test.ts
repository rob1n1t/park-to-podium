import { describe, expect, it } from 'vitest'
import { serializePark, deserializePark } from './parkStorage'
import { type Park, DEFAULT_GREENFEE } from '../domain/park'

describe('serializePark', () => {
    it('includes the save version and park data', () => {
        const park: Park = {
            course: {
                holes: [],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: 1234,
        }

        const result = serializePark(park)
        const parsed = JSON.parse(result)

        expect(parsed).toEqual({
            version: 1,
            park: park,
        })
    })
})

describe('deserializePark', () => {
    it('returns invalid for broken JSON', () => {
        const result = deserializePark('{broken json')

        expect(result).toEqual({ status: 'invalid' })
    })

    it('returns the park from a valid version 1 save', () => {
        const park: Park = {
            course: {
                holes: [],
                capacity: 9,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: 1234,
        }

        const text = serializePark(park)
        const result = deserializePark(text)

        expect(result).toEqual({
            status: 'loaded',
            park: park,
        })
    })

    it('returns unsupported-version for a newer save version', () => {
        const text = JSON.stringify({ version: 2})
        const result = deserializePark(text)

        expect(result).toEqual({ status: 'unsupported-version'})
    })

    it('returns invalid when holes is not a list', () => {
        const park = {
            course: {
                holes: null,
                capacity: 18,
                greenfee: DEFAULT_GREENFEE,
            },
            facilities: [],
            birdieBucks: 1,
        }
        const text = JSON.stringify({version: 1, park})
        const result = deserializePark(text)

        expect(result).toEqual({status: 'invalid'})
    })
})