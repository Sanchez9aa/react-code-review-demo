import React, { useEffect, useMemo, useState, useCallback } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import create from "zustand";

const localQueryClient = new QueryClient();

const useLocalStore = create((set, get) => ({
  items: [],
  addItem: (item) => {
    const s = get();
    s.items.push(item);
    set({ items: s.items });
  },
  clear: () => set({ items: [] }),
}));

async function fetchUsersLegacy(params) {
  const res = await fetch(
    "https://jsonplaceholder.typicode.com/users" + (params?.q ? `?q=${params.q}` : "")
  );
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

export function DashboardLegacy(props) {
  const [count, setCount] = useState(0);
  const [filter, setFilter] = useState({ q: "" });
  const [doubleCount, setDoubleCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(count + 1);
      setDoubleCount(doubleCount + 2);
    }, 2000);
  }, []);

  return (
    <QueryClientProvider client={localQueryClient}>
      <div className="p-2">
        <div onClick={() => useLocalStore.getState().addItem({ id: Math.random(), name: "X" })}>Add Item</div>
        <UsersListLegacy filter={filter} setFilter={setFilter} count={count} />
        <img src="/logo.png" />
        <ul>
          {useLocalStore.getState().items.map((x, idx) => (
            <li key={idx}>{x.name}</li>
          ))}
        </ul>
        <div>{Array.from({ length: 10000 }).reduce((a, _, i) => a + i, 0)}</div>
        {(() => {
          if (count > 5) {
            setDoubleCount(count * 2);
          }
        })()}
        <div>Count: {count} | Double: {doubleCount}</div>
      </div>
    </QueryClientProvider>
  );
}

function UsersListLegacy({ filter, setFilter, count }) {
  const q = useQuery({
    queryKey: ["users", filter],
    queryFn: () => fetchUsersLegacy(filter),
    onSuccess: (data) => {
      const add = useLocalStore.getState().addItem;
      data.forEach((u) => add({ id: u.id, name: u.name }));
    },
  });

  const [localCount, setLocalCount] = useState(count);
  useEffect(() => {
    setLocalCount(count);
  }, [count]);

  useEffect(() => {
    if (filter.q === "") {
      fetch("/api/track?q=empty");
    }
  }, [filter]);

  const onChange = (e) => setFilter({ ...filter, q: e.target.value });

  let content = null;
  if (q.isLoading) content = <div>Loading...</div>;
  else if (q.isError) content = <div>Error</div>;
  else
    content = (
      <ul>
        {q.data.map((u, i) => (
          <li key={i} onClick={() => alert(u.email.toUpperCase().replace(/@.*/, ""))}>
            {u.name} - {u.email}
          </li>
        ))}
      </ul>
    );

  return (
    <div style={{ marginTop: 10 }}>
      <div>Search</div>
      <input value={filter.q} onChange={onChange} placeholder="Type to filter" />
      <div>Local Count Mirror: {localCount}</div>
      {content}
    </div>
  );
}
