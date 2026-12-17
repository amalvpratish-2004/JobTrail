import { useEffect, useState } from 'react';
import useDebounce from '../hooks/useDebounce';

const statuses = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
const sorts = [
  ['createdAt_desc', 'Newest first'],
  ['createdAt_asc', 'Oldest first'],
  ['appliedDate_desc', 'Applied date: newest'],
  ['appliedDate_asc', 'Applied date: oldest'],
  ['company_asc', 'Company: A–Z'],
  ['company_desc', 'Company: Z–A'],
];

export default function Filters({ status, search, sort, onChange }) {
  const [searchText, setSearchText] = useState(search);
  const debouncedSearch = useDebounce(searchText, 300);

  useEffect(() => {
    if (debouncedSearch !== search) onChange({ search: debouncedSearch });
  }, [debouncedSearch, onChange, search]);

  return (
    <section className="filters" aria-label="Filter applications">
      <label className="filter-field">
        <span className="sr-only">Search</span>
        <input
          type="search"
          value={searchText}
          placeholder="Company or role"
          onChange={(event) => setSearchText(event.target.value)}
        />
      </label>
      <label className="filter-field">
        <span className="sr-only">Status</span>
        <select value={status} onChange={(event) => onChange({ status: event.target.value })}>
          <option value="">All statuses</option>
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value[0].toUpperCase() + value.slice(1)}
            </option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        <span className="sr-only">Sort by</span>
        <select value={sort} onChange={(event) => onChange({ sort: event.target.value })}>
          {sorts.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
    </section>
  );
}
