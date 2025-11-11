import React, { useState, useMemo } from 'react';
import { TableData, TableRow, Filter, Sort, DatabaseView, FilterOperator, SortDirection } from '../../types';
import { generateId } from '../../utils/storage';
import TableBlock from './TableBlock';
import './DatabaseBlock.css';

interface DatabaseBlockProps {
  tableData: TableData;
  onUpdate: (tableData: TableData) => void;
}

const DatabaseBlock: React.FC<DatabaseBlockProps> = ({ tableData, onUpdate }) => {
  const [showFilters, setShowFilters] = useState(false);
  const [showSorts, setShowSorts] = useState(false);

  // Get current view or create default
  const currentView = useMemo(() => {
    if (!tableData.views || tableData.views.length === 0) {
      return {
        id: 'default',
        name: 'Table View',
        type: 'table' as const,
        filters: [],
        sorts: [],
        hiddenColumns: []
      };
    }
    const viewId = tableData.currentViewId || tableData.views[0].id;
    return tableData.views.find(v => v.id === viewId) || tableData.views[0];
  }, [tableData.views, tableData.currentViewId]);

  // Apply filters to rows
  const applyFilters = (rows: TableRow[], filters: Filter[]): TableRow[] => {
    if (filters.length === 0) return rows;

    return rows.filter(row => {
      return filters.every(filter => {
        const cellValue = row.cells[filter.columnId];

        switch (filter.operator) {
          case 'equals':
            return cellValue === filter.value;
          case 'not_equals':
            return cellValue !== filter.value;
          case 'contains':
            return String(cellValue || '').toLowerCase().includes(String(filter.value || '').toLowerCase());
          case 'not_contains':
            return !String(cellValue || '').toLowerCase().includes(String(filter.value || '').toLowerCase());
          case 'is_empty':
            return !cellValue || cellValue === '' || cellValue === false;
          case 'is_not_empty':
            return cellValue && cellValue !== '' && cellValue !== false;
          case 'greater_than':
            return Number(cellValue) > Number(filter.value);
          case 'less_than':
            return Number(cellValue) < Number(filter.value);
          default:
            return true;
        }
      });
    });
  };

  // Apply sorts to rows
  const applySorts = (rows: TableRow[], sorts: Sort[]): TableRow[] => {
    if (sorts.length === 0) return rows;

    const sortedRows = [...rows];
    sortedRows.sort((a, b) => {
      for (const sort of sorts) {
        const aValue = a.cells[sort.columnId];
        const bValue = b.cells[sort.columnId];

        let comparison = 0;
        if (aValue === bValue) continue;

        if (aValue == null) comparison = 1;
        else if (bValue == null) comparison = -1;
        else if (typeof aValue === 'number' && typeof bValue === 'number') {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        if (comparison !== 0) {
          return sort.direction === 'asc' ? comparison : -comparison;
        }
      }
      return 0;
    });

    return sortedRows;
  };

  // Get filtered and sorted data
  const processedData = useMemo(() => {
    let processedRows = [...tableData.rows];
    processedRows = applyFilters(processedRows, currentView.filters);
    processedRows = applySorts(processedRows, currentView.sorts);

    return {
      ...tableData,
      rows: processedRows
    };
  }, [tableData, currentView.filters, currentView.sorts]);

  // Add filter
  const addFilter = () => {
    if (tableData.columns.length === 0) return;

    const newFilter: Filter = {
      id: generateId(),
      columnId: tableData.columns[0].id,
      operator: 'equals',
      value: ''
    };

    updateView({
      ...currentView,
      filters: [...currentView.filters, newFilter]
    });
  };

  // Update filter
  const updateFilter = (filterId: string, updates: Partial<Filter>) => {
    const updatedFilters = currentView.filters.map(f =>
      f.id === filterId ? { ...f, ...updates } : f
    );

    updateView({
      ...currentView,
      filters: updatedFilters
    });
  };

  // Remove filter
  const removeFilter = (filterId: string) => {
    updateView({
      ...currentView,
      filters: currentView.filters.filter(f => f.id !== filterId)
    });
  };

  // Add sort
  const addSort = () => {
    if (tableData.columns.length === 0) return;

    const newSort: Sort = {
      columnId: tableData.columns[0].id,
      direction: 'asc'
    };

    updateView({
      ...currentView,
      sorts: [...currentView.sorts, newSort]
    });
  };

  // Update sort
  const updateSort = (index: number, updates: Partial<Sort>) => {
    const updatedSorts = currentView.sorts.map((s, i) =>
      i === index ? { ...s, ...updates } : s
    );

    updateView({
      ...currentView,
      sorts: updatedSorts
    });
  };

  // Remove sort
  const removeSort = (index: number) => {
    updateView({
      ...currentView,
      sorts: currentView.sorts.filter((_, i) => i !== index)
    });
  };

  // Update view in table data
  const updateView = (updatedView: DatabaseView) => {
    const views = tableData.views || [currentView];
    const viewIndex = views.findIndex(v => v.id === currentView.id);

    const updatedViews = viewIndex >= 0
      ? views.map((v, i) => i === viewIndex ? updatedView : v)
      : [...views, updatedView];

    onUpdate({
      ...tableData,
      views: updatedViews,
      currentViewId: updatedView.id
    });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getOperatorLabel = (operator: FilterOperator): string => {
    const labels: Record<FilterOperator, string> = {
      'equals': '=',
      'not_equals': '≠',
      'contains': '⊃',
      'not_contains': '⊅',
      'is_empty': 'Is empty',
      'is_not_empty': 'Is not empty',
      'greater_than': '>',
      'less_than': '<'
    };
    return labels[operator];
  };

  return (
    <div className="database-block">
      <div className="database-toolbar">
        <div className="database-toolbar-left">
          <button
            className={`toolbar-button ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <span className="button-icon">🔍</span>
            Filter
            {currentView.filters.length > 0 && (
              <span className="badge">{currentView.filters.length}</span>
            )}
          </button>
          <button
            className={`toolbar-button ${showSorts ? 'active' : ''}`}
            onClick={() => setShowSorts(!showSorts)}
          >
            <span className="button-icon">⇅</span>
            Sort
            {currentView.sorts.length > 0 && (
              <span className="badge">{currentView.sorts.length}</span>
            )}
          </button>
        </div>
        <div className="database-toolbar-right">
          <span className="row-count">
            {processedData.rows.length} / {tableData.rows.length} rows
          </span>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="filters-panel">
          <div className="panel-header">
            <h3>Filters</h3>
            <button onClick={addFilter} className="add-button">
              + Add Filter
            </button>
          </div>
          {currentView.filters.length === 0 ? (
            <div className="empty-state">No filters applied</div>
          ) : (
            <div className="filters-list">
              {currentView.filters.map(filter => {
                const column = tableData.columns.find(c => c.id === filter.columnId);
                return (
                  <div key={filter.id} className="filter-row">
                    <select
                      value={filter.columnId}
                      onChange={(e) => updateFilter(filter.id, { columnId: e.target.value })}
                      className="filter-select"
                    >
                      {tableData.columns.map(col => (
                        <option key={col.id} value={col.id}>{col.name}</option>
                      ))}
                    </select>
                    <select
                      value={filter.operator}
                      onChange={(e) => updateFilter(filter.id, { operator: e.target.value as FilterOperator })}
                      className="filter-select"
                    >
                      <option value="equals">Equals</option>
                      <option value="not_equals">Not equals</option>
                      <option value="contains">Contains</option>
                      <option value="not_contains">Not contains</option>
                      <option value="is_empty">Is empty</option>
                      <option value="is_not_empty">Is not empty</option>
                      {column?.type === 'number' && (
                        <>
                          <option value="greater_than">Greater than</option>
                          <option value="less_than">Less than</option>
                        </>
                      )}
                    </select>
                    {filter.operator !== 'is_empty' && filter.operator !== 'is_not_empty' && (
                      <input
                        type={column?.type === 'number' ? 'number' : 'text'}
                        value={filter.value || ''}
                        onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                        className="filter-input"
                        placeholder="Value"
                      />
                    )}
                    <button
                      onClick={() => removeFilter(filter.id)}
                      className="remove-button"
                      title="Remove filter"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sorts Panel */}
      {showSorts && (
        <div className="sorts-panel">
          <div className="panel-header">
            <h3>Sorts</h3>
            <button onClick={addSort} className="add-button">
              + Add Sort
            </button>
          </div>
          {currentView.sorts.length === 0 ? (
            <div className="empty-state">No sorts applied</div>
          ) : (
            <div className="sorts-list">
              {currentView.sorts.map((sort, index) => (
                <div key={index} className="sort-row">
                  <select
                    value={sort.columnId}
                    onChange={(e) => updateSort(index, { columnId: e.target.value })}
                    className="sort-select"
                  >
                    {tableData.columns.map(col => (
                      <option key={col.id} value={col.id}>{col.name}</option>
                    ))}
                  </select>
                  <select
                    value={sort.direction}
                    onChange={(e) => updateSort(index, { direction: e.target.value as SortDirection })}
                    className="sort-select"
                  >
                    <option value="asc">Ascending ↑</option>
                    <option value="desc">Descending ↓</option>
                  </select>
                  <button
                    onClick={() => removeSort(index)}
                    className="remove-button"
                    title="Remove sort"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <TableBlock tableData={processedData} onUpdate={onUpdate} />
    </div>
  );
};

export default DatabaseBlock;
