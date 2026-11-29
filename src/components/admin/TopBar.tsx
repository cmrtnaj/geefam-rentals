interface TopBarProps {
  /** The message next to Refresh when n8n can't be reached. */
  status: string;
  onRefresh: () => void;
  onSignOut: () => void;
}

/** The admin top bar: title, load message, Refresh and Sign out. */
export function TopBar({ status, onRefresh, onSignOut }: TopBarProps) {
  return (
    <div className="bar">
      <h2>GeeFam Rentals</h2>
      <div className="row" style={{ margin: 0 }}>
        <span className="load-msg" id="st">
          {status}
        </span>
        <button className="btn btn-outline sm" id="rf" onClick={onRefresh}>
          Refresh
        </button>
        <button className="btn btn-outline sm" id="lo" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
