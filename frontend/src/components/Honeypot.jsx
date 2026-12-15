import React from 'react';

/**
 * Web3Forms' spam honeypot: a checkbox hidden from people that only bots tick.
 * Its value is sent as `botcheck`, and Web3Forms drops submissions where it is true.
 */
export function Honeypot({ checked, onChange }) {
  return (
    <input
      type="checkbox"
      name="botcheck"
      className="hidden"
      style={{ display: 'none' }}
      tabIndex={-1}
      autoComplete="off"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  );
}
