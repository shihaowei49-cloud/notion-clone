import React from 'react';
import { Page } from '../../types';
import './Breadcrumb.css';

interface BreadcrumbProps {
  currentPage: Page;
  allPages: Record<string, Page>;
  onNavigate: (pageId: string) => void;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ currentPage, allPages, onNavigate }) => {
  // Build breadcrumb trail from current page to root
  const buildBreadcrumbTrail = (): Page[] => {
    const trail: Page[] = [];
    let page: Page | undefined = currentPage;

    // Traverse up the parent chain
    while (page) {
      trail.unshift(page); // Add to beginning of array
      if (page.parentId) {
        page = allPages[page.parentId];
      } else {
        page = undefined;
      }
    }

    return trail;
  };

  const breadcrumbTrail = buildBreadcrumbTrail();

  // Don't show breadcrumb if it's a root page with no parents
  if (breadcrumbTrail.length <= 1) {
    return null;
  }

  return (
    <div className="breadcrumb-container">
      <nav className="breadcrumb">
        {breadcrumbTrail.map((page, index) => {
          const isLast = index === breadcrumbTrail.length - 1;

          return (
            <React.Fragment key={page.id}>
              {index > 0 && <span className="breadcrumb-separator">/</span>}

              {isLast ? (
                <span className="breadcrumb-item current">
                  {page.icon && <span className="breadcrumb-icon">{page.icon}</span>}
                  <span className="breadcrumb-title">{page.title}</span>
                </span>
              ) : (
                <button
                  className="breadcrumb-item link"
                  onClick={() => onNavigate(page.id)}
                >
                  {page.icon && <span className="breadcrumb-icon">{page.icon}</span>}
                  <span className="breadcrumb-title">{page.title}</span>
                </button>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
};

export default Breadcrumb;
