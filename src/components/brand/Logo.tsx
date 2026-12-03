/** The business name in the header, linking back to the top of the page. */
export function Logo() {
  return (
    <a className="brand" href="#home" aria-label="GeeFam Rentals home">
      <span>
        GeeFam <span style={{ fontWeight: 400, color: '#718077' }}>Rentals</span>
      </span>
    </a>
  );
}
