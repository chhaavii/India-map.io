import { useEffect, useMemo, useRef, useState } from 'react'
import { GeoJSON, MapContainer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const INDIA_GEOJSON_URL =
  'https://raw.githubusercontent.com/manvendras1ngh/indian-map/main/src/assets/india_states.json'

const MapControl = ({ mapRef }) => {
  const map = useMap()

  useMemo(() => {
    if (map) mapRef.current = map
  }, [map, mapRef])

  return null
}

export default function App() {
  const mapRef = useRef(null)
  const [geo, setGeo] = useState(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      const res = await fetch(INDIA_GEOJSON_URL)
      if (!res.ok) throw new Error(`Failed to load GeoJSON: ${res.status}`)
      const json = await res.json()
      if (!cancelled) setGeo(json)
    }

    load().catch((e) => {
      // eslint-disable-next-line no-console
      console.error(e)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const geoMapStyle = useMemo(
    () => ({
      color: 'black',
      weight: '0.3',
      fillColor: 'beige',
      fillOpacity: 0.4,
    }),
    [],
  )

  const handleEachFeature = (feature, layer) => {
    if (feature?.properties?.ST_NM) layer.bindTooltip(feature.properties.ST_NM)

    layer.on({
      mouseover: (e) => {
        const target = e.target
        target.setStyle({
          fillColor: 'skyblue',
          fillOpacity: 1,
        })
      },
      mouseout: (e) => {
        const target = e.target
        target.setStyle({
          fillColor: 'beige',
          fillOpacity: 0.4,
        })
      },
      click: () => {
        const map = mapRef.current
        if (!map) return

        const bounds = layer.getBounds()
        if (map.getZoom() <= 5) {
          map.flyToBounds(bounds, { maxZoom: 8 })
        } else {
          map.flyTo([22, 82], 5)
        }
      },
    })
  }

  return (
    <MapContainer
      style={{ height: '100vh', width: '100%' }}
      center={[22, 82]}
      zoom={5}
      scrollWheelZoom={false}
      doubleClickZoom={false}
    >
      <MapControl mapRef={mapRef} />
      {geo ? <GeoJSON data={geo} onEachFeature={handleEachFeature} style={geoMapStyle} /> : null}
    </MapContainer>
  )
}
