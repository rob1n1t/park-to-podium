import { useState } from 'react'
import {
  buildNextHole,
  HOLE_CONSTRUCTION_COST,
  DEFAULT_GREENFEE,
  calculateHourlyGreenfeeIncome,
  calculateHourlyVisitors,
} from './domain/park'
import type {
  Course,
  Facility,
  Hole,
  Park,
  ParkItem
} from './domain/park'
import './App.css'

import { loadPark, savePark } from './storage/parkStorage'

const STARTING_BIRDIE_BUCKS = 9000

const holes: Hole[] = []

const course: Course = {
  holes: holes,
  capacity: 9,
  greenfee: DEFAULT_GREENFEE,
}

const facilities: Facility[] = [
  {
    id: 'workshop',
    name: 'Workshop',
    kind: 'facility',
  },
]

const clubhouse: Facility = {
  id: 'clubhouse',
  name: 'Clubhouse',
  kind: 'facility',
}

const initialPark: Park = {
  course: course,
  facilities: [clubhouse, ...facilities],
  birdieBucks: STARTING_BIRDIE_BUCKS,
}

function App() {
  const [loadResult] = useState(loadPark)
  const [park, setPark] = useState<Park>(
    loadResult.status === 'loaded' ? loadResult.park : initialPark,
  )
  const [saveFailed, setSaveFailed] = useState(false)
  const canSave = loadResult.status === 'loaded' || loadResult.status === 'missing'
  const [selectedItem, setSelectedItem] = useState<ParkItem | null>(null)
  const hourlyVisitors = calculateHourlyVisitors(park.course)
  const hourlyGreenfeeIncome = calculateHourlyGreenfeeIncome(park.course)

  function handleBuildHole() {
    const nextPark = buildNextHole(park)
    setPark(nextPark)
    if (canSave) {
      const saveResult = savePark(nextPark)
      setSaveFailed(saveResult.status === 'storage-error')
    }
  }

  return (
    <main>
      <h1>Park to Podium</h1>
      {!canSave && (
        <p>Saved data could not be loaded. Changes will not be saved.</p>
      )}
      {saveFailed && (
        <p role="alert">Your latest changes could not be saved.</p>
      )}
      <section className="park-stats" aria-label="Park statistics">
        <p className="park-stat">Birdie Bucks: {park.birdieBucks}</p>
        <p className="park-stat">Expected visitors: {hourlyVisitors}/h</p>
        <p className="park-stat">
          Expected greenfee income: +{hourlyGreenfeeIncome} BB/h
        </p>
      </section>
      <section className="park">
        <h2>Disc Golf Park</h2>
        <div className="holes">
          {park.course.holes.length < park.course.capacity && (
            <div className="empty-course">
              <p>
                {park.course.holes.length === 0
                  ? 'Your course is empty. Build your first hole to get started.'
                  : `${park.course.holes.length} of ${park.course.capacity} holes built.`
                }
              </p>

              <button
                type="button"
                disabled={park.birdieBucks < HOLE_CONSTRUCTION_COST}
                onClick={handleBuildHole}
              >
                {park.course.holes.length === 0
                  ? 'Build first hole'
                  : 'Build next hole'}
                {' - '}
                {HOLE_CONSTRUCTION_COST} Birdie Bucks
              </button>
            </div>
          )}
          {park.course.holes.length >= park.course.capacity && (
            <p className="course-complete">
              Your {park.course.capacity}-hole course is complete.
            </p>
          )}
          {park.course.holes.map((hole) => (
            <button
              className={selectedItem?.id === hole.id ? 'hole selected' : 'hole'}
              type="button"
              aria-pressed={selectedItem?.id === hole.id}
              key={hole.id}
              onClick={() => setSelectedItem(hole)}
            >
              {hole.name}
            </button>
          ))}
        </div>
        <button
          className={selectedItem?.id === clubhouse.id ? 'clubhouse selected' : 'clubhouse'}
          type="button"
          aria-pressed={selectedItem?.id === clubhouse.id}
          onClick={() => setSelectedItem(clubhouse)}
        >
          {clubhouse.name}
        </button>
        <div className="facilities">
          {facilities.map((facility) => (
            <button
              className={selectedItem?.id === facility.id ? 'facility selected' : 'facility'}
              type="button"
              aria-pressed={selectedItem?.id === facility.id}
              key={facility.id}
              onClick={() => setSelectedItem(facility)}
            >
              {facility.name}
            </button>
          ))}
        </div>
        <section className="details">
          <h3>Park Object Details</h3>
          {selectedItem ? (
            <div>
              <p>Name: {selectedItem.name}</p>
              <p>Type: {selectedItem.kind}</p>
            </div>
          ) : (
            <p>Select a park object to view its details.</p>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
