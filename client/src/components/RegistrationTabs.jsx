import { Factory, UserCheck } from 'lucide-react';

export function RegistrationTabs({ activeTab }) {
  return (
    <nav className="tabs">
      <a
        href="#attendee"
        aria-current={activeTab === 'attendee' ? 'page' : undefined}
      >
        <UserCheck size={16} strokeWidth={2.2} />
        <span>Attendee</span>
      </a>
      <a
        href="#exhibitor"
        aria-current={activeTab === 'exhibitor' ? 'page' : undefined}
      >
        <Factory size={16} strokeWidth={2.2} />
        <span>Exhibitor</span>
      </a>
    </nav>
  );
}
