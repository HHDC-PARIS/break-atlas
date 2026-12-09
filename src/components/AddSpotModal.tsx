import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { MapPin, Upload, X } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import type { Continent, SpotType } from '../types';

const CONTINENTS: Continent[] = [
  'Europe',
  'Asia',
  'North America',
  'South America',
  'Africa',
  'Oceania',
];

export function AddSpotModal() {
  const {
    isAddSpotOpen,
    closeAddSpot,
    pickedCoords,
    startLocationPick,
    addSpot,
    pushToast,
  } = useAtlas();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<SpotType>('spot');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [continent, setContinent] = useState<Continent>('Europe');
  const [venue, setVenue] = useState('');
  const [schedule, setSchedule] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [crew, setCrew] = useState('');
  const [instagram, setInstagram] = useState('');
  const [website, setWebsite] = useState('');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [contact, setContact] = useState('');
  const [floorType, setFloorType] = useState('');
  const [entryFee, setEntryFee] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [manualLat, setManualLat] = useState<string | null>(null);
  const [manualLng, setManualLng] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const latInput = manualLat ?? (pickedCoords ? pickedCoords.lat.toFixed(5) : '');
  const lngInput = manualLng ?? (pickedCoords ? pickedCoords.lng.toFixed(5) : '');

  useEffect(() => {
    if (!isAddSpotOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAddSpot();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAddSpotOpen, closeAddSpot]);

  if (!isAddSpotOpen) return null;

  const handleImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      pushToast('Please choose an image smaller than 2 MB.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      pushToast('Please pick a location on the map or enter coordinates.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const tags = tagsRaw
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      await addSpot({
        title: title.trim(),
        type,
        city: city.trim(),
        country: country.trim(),
        continent,
        venue: venue.trim() || undefined,
        lat,
        lng,
        schedule: schedule.trim() || 'Open community sessions',
        eventDate: eventDate ? new Date(eventDate).toISOString() : undefined,
        crew: crew.trim() || 'Local Community',
        instagram: instagram.trim() || undefined,
        website: website.trim() || undefined,
        registrationUrl: registrationUrl.trim() || undefined,
        contact: contact.trim() || undefined,
        floorType: floorType.trim() || undefined,
        entryFee: entryFee.trim() || undefined,
        tags,
        description: description.trim(),
        image: image.trim(),
      });

      // Reset form after publish
      setTitle('');
      setCity('');
      setCountry('');
      setVenue('');
      setSchedule('');
      setEventDate('');
      setCrew('');
      setInstagram('');
      setWebsite('');
      setRegistrationUrl('');
      setContact('');
      setFloorType('');
      setEntryFee('');
      setTagsRaw('');
      setImage('');
      setDescription('');
      setManualLat(null);
      setManualLng(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Add new breaking spot"
      onClick={closeAddSpot}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-plain">
          <h2>Add Spot, Jam, or Cypher</h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label="Close modal"
            onClick={closeAddSpot}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll">
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="spot-title">Title *</label>
              <input
                id="spot-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Central Station Open Practice"
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-type">Category *</label>
                <select
                  id="spot-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as SpotType)}
                >
                  <option value="spot">Training Spot</option>
                  <option value="jam">Jam / Battle</option>
                  <option value="cypher">Open Cypher</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="spot-continent">Continent *</label>
                <select
                  id="spot-continent"
                  value={continent}
                  onChange={(e) => setContinent(e.target.value as Continent)}
                >
                  {CONTINENTS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label>Map Coordinates *</label>
              <button
                id="pick-on-map-btn"
                type="button"
                className="loc-picker-trigger"
                onClick={() => {
                  setManualLat(null);
                  setManualLng(null);
                  startLocationPick();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={16} style={{ color: 'var(--accent)' }} />
                  {latInput && lngInput
                    ? `Pinned: ${latInput}, ${lngInput}`
                    : 'Click to pick exact pin on the map'}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600 }}>
                  Open Map
                </span>
              </button>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-lat">Latitude *</label>
                <input
                  id="spot-lat"
                  type="number"
                  step="any"
                  required
                  value={latInput}
                  onChange={(e) => setManualLat(e.target.value)}
                  placeholder="48.8566"
                />
              </div>
              <div className="field">
                <label htmlFor="spot-lng">Longitude *</label>
                <input
                  id="spot-lng"
                  type="number"
                  step="any"
                  required
                  value={lngInput}
                  onChange={(e) => setManualLng(e.target.value)}
                  placeholder="2.3522"
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-city">City *</label>
                <input
                  id="spot-city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Paris"
                />
              </div>
              <div className="field">
                <label htmlFor="spot-country">Country *</label>
                <input
                  id="spot-country"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="France"
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-venue">Venue / Address</label>
                <input
                  id="spot-venue"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="5 Rue Curial"
                />
              </div>
              <div className="field">
                <label htmlFor="spot-crew">Host / Local Crew</label>
                <input
                  id="spot-crew"
                  value={crew}
                  onChange={(e) => setCrew(e.target.value)}
                  placeholder="Paris City Breakers"
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-schedule">Schedule / Hours</label>
                <input
                  id="spot-schedule"
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="Tue & Thu · 18:00–21:00"
                />
              </div>
              <div className="field">
                <label htmlFor="spot-date">Event Date (adds to Calendar)</label>
                <input
                  id="spot-date"
                  type="datetime-local"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-floor">Floor Type</label>
                <input
                  id="spot-floor"
                  value={floorType}
                  onChange={(e) => setFloorType(e.target.value)}
                  placeholder="Smooth concrete / linoleum"
                />
              </div>
              <div className="field">
                <label htmlFor="spot-fee">Entry Fee / Contact</label>
                <input
                  id="spot-fee"
                  value={entryFee}
                  onChange={(e) => setEntryFee(e.target.value)}
                  placeholder="Free / €5"
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-web">Official Website (Optional)</label>
                <input
                  id="spot-web"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://event-or-venue.com"
                />
              </div>
              <div className="field">
                <label htmlFor="spot-reg">Registration / and8.dance URL</label>
                <input
                  id="spot-reg"
                  value={registrationUrl}
                  onChange={(e) => setRegistrationUrl(e.target.value)}
                  placeholder="https://and8.dance/en/e/..."
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="spot-ig">Instagram Account</label>
                <input
                  id="spot-ig"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@event_or_spot_ig"
                />
              </div>
              <div className="field">
                <label htmlFor="spot-contact">Contact (Email / Phone)</label>
                <input
                  id="spot-contact"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="info@jam.org"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="spot-tags">Tags (comma-separated)</label>
              <input
                id="spot-tags"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="indoor, smooth-floor, all-levels"
              />
            </div>

            <div className="field">
              <label htmlFor="spot-img">Cover Photo URL or Upload (Optional)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="spot-img"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://... (defaults to category photo)"
                />
                <label className="btn" style={{ cursor: 'pointer', flexShrink: 0 }}>
                  <Upload size={15} /> Upload
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageFile}
                  />
                </label>
              </div>
            </div>

            <div className="field">
              <label htmlFor="spot-desc">Description</label>
              <textarea
                id="spot-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share floor conditions, speaker rules, vibe, and tips for visiting breakers..."
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn" onClick={closeAddSpot}>
                Cancel
              </button>
              <button
                id="submit-spot-btn"
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Publishing...' : 'Publish Spot'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
