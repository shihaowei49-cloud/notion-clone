import React, { useState } from 'react';
import { TableData, TableColumn, TableRow } from '../../types';
import { generateId } from '../../utils/storage';
import './TableBlock.css';

interface TableBlockProps {
  tableData: TableData;
  onUpdate: (tableData: TableData) => void;
}

const TableBlock: React.FC<TableBlockProps> = ({ tableData, onUpdate }) => {
  const [editingCell, setEditingCell] = useState<{ rowId: string; columnId: string } | null>(null);

  const addColumn = () => {
    const newColumn: TableColumn = {
      id: generateId(),
      name: `Column ${tableData.columns.length + 1}`,
      type: 'text',
      width: 150
    };

    const updatedRows = tableData.rows.map(row => ({
      ...row,
      cells: { ...row.cells, [newColumn.id]: '' }
    }));

    onUpdate({
      columns: [...tableData.columns, newColumn],
      rows: updatedRows
    });
  };

  const addRow = () => {
    const newRow: TableRow = {
      id: generateId(),
      cells: {}
    };

    tableData.columns.forEach(col => {
      newRow.cells[col.id] = col.type === 'checkbox' ? false : '';
    });

    onUpdate({
      ...tableData,
      rows: [...tableData.rows, newRow]
    });
  };

  const deleteRow = (rowId: string) => {
    onUpdate({
      ...tableData,
      rows: tableData.rows.filter(row => row.id !== rowId)
    });
  };

  const deleteColumn = (columnId: string) => {
    const updatedRows = tableData.rows.map(row => {
      const newCells = { ...row.cells };
      delete newCells[columnId];
      return { ...row, cells: newCells };
    });

    onUpdate({
      columns: tableData.columns.filter(col => col.id !== columnId),
      rows: updatedRows
    });
  };

  const updateCell = (rowId: string, columnId: string, value: any) => {
    const updatedRows = tableData.rows.map(row => {
      if (row.id === rowId) {
        return {
          ...row,
          cells: { ...row.cells, [columnId]: value }
        };
      }
      return row;
    });

    onUpdate({
      ...tableData,
      rows: updatedRows
    });
  };

  const updateColumnName = (columnId: string, newName: string) => {
    const updatedColumns = tableData.columns.map(col => {
      if (col.id === columnId) {
        return { ...col, name: newName };
      }
      return col;
    });

    onUpdate({
      ...tableData,
      columns: updatedColumns
    });
  };

  const updateColumnType = (columnId: string, newType: string) => {
    const updatedColumns = tableData.columns.map(col => {
      if (col.id === columnId) {
        const updatedCol = { ...col, type: newType as any };
        // Add default options for select types
        if ((newType === 'select' || newType === 'multi-select') && !updatedCol.options) {
          updatedCol.options = ['Option 1', 'Option 2', 'Option 3'];
        }
        return updatedCol;
      }
      return col;
    });

    // Update cell values to match new type
    const updatedRows = tableData.rows.map(row => {
      const newCells = { ...row.cells };
      if (newType === 'checkbox') {
        newCells[columnId] = false;
      } else if (newType === 'multi-select') {
        newCells[columnId] = [];
      } else if (newType === 'number') {
        const currentValue = row.cells[columnId];
        newCells[columnId] = currentValue ? Number(currentValue) || 0 : '';
      } else {
        newCells[columnId] = String(row.cells[columnId] || '');
      }
      return { ...row, cells: newCells };
    });

    onUpdate({
      columns: updatedColumns,
      rows: updatedRows
    });
  };

  const renderCell = (row: TableRow, column: TableColumn) => {
    const isEditing = editingCell?.rowId === row.id && editingCell?.columnId === column.id;
    const value = row.cells[column.id];

    // Checkbox type
    if (column.type === 'checkbox') {
      return (
        <input
          type="checkbox"
          checked={value || false}
          onChange={(e) => updateCell(row.id, column.id, e.target.checked)}
          className="table-checkbox"
        />
      );
    }

    // Select type
    if (column.type === 'select') {
      if (isEditing) {
        return (
          <select
            value={value || ''}
            onChange={(e) => {
              updateCell(row.id, column.id, e.target.value);
              setEditingCell(null);
            }}
            onBlur={() => setEditingCell(null)}
            autoFocus
            className="table-cell-select"
          >
            <option value="">Select...</option>
            {column.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      }
      return (
        <div
          className="table-cell-content"
          onClick={() => setEditingCell({ rowId: row.id, columnId: column.id })}
        >
          {value && <span className="select-tag">{value}</span>}
        </div>
      );
    }

    // Multi-select type
    if (column.type === 'multi-select') {
      const values = Array.isArray(value) ? value : [];
      if (isEditing) {
        return (
          <select
            multiple
            value={values}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions).map(opt => opt.value);
              updateCell(row.id, column.id, selected);
            }}
            onBlur={() => setEditingCell(null)}
            className="table-cell-multiselect"
            autoFocus
          >
            {column.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      }
      return (
        <div
          className="table-cell-content"
          onClick={() => setEditingCell({ rowId: row.id, columnId: column.id })}
        >
          <div className="multi-select-tags">
            {values.map((val, i) => (
              <span key={i} className="select-tag">{val}</span>
            ))}
          </div>
        </div>
      );
    }

    // Date type
    if (column.type === 'date') {
      if (isEditing) {
        return (
          <input
            type="date"
            value={value || ''}
            onChange={(e) => updateCell(row.id, column.id, e.target.value)}
            onBlur={() => setEditingCell(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setEditingCell(null);
              }
            }}
            autoFocus
            className="table-cell-input"
          />
        );
      }
      return (
        <div
          className="table-cell-content"
          onClick={() => setEditingCell({ rowId: row.id, columnId: column.id })}
        >
          {value ? new Date(value).toLocaleDateString() : ''}
        </div>
      );
    }

    // URL type
    if (column.type === 'url') {
      if (isEditing) {
        return (
          <input
            type="url"
            value={value || ''}
            onChange={(e) => updateCell(row.id, column.id, e.target.value)}
            onBlur={() => setEditingCell(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setEditingCell(null);
              }
            }}
            autoFocus
            className="table-cell-input"
            placeholder="https://..."
          />
        );
      }
      return (
        <div
          className="table-cell-content"
          onClick={() => setEditingCell({ rowId: row.id, columnId: column.id })}
        >
          {value && (
            <a href={value} target="_blank" rel="noopener noreferrer" className="cell-url">
              {value}
            </a>
          )}
        </div>
      );
    }

    // Text and Number types
    if (isEditing) {
      return (
        <input
          type={column.type === 'number' ? 'number' : 'text'}
          value={value || ''}
          onChange={(e) => updateCell(row.id, column.id, e.target.value)}
          onBlur={() => setEditingCell(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setEditingCell(null);
            }
          }}
          autoFocus
          className="table-cell-input"
        />
      );
    }

    return (
      <div
        className="table-cell-content"
        onClick={() => setEditingCell({ rowId: row.id, columnId: column.id })}
      >
        {value || ''}
      </div>
    );
  };

  return (
    <div className="table-block">
      <div className="table-toolbar">
        <button onClick={addRow} className="table-button">
          + Add Row
        </button>
        <button onClick={addColumn} className="table-button">
          + Add Column
        </button>
      </div>

      <div className="table-container">
        <table className="notion-table">
          <thead>
            <tr>
              <th className="table-index-header">#</th>
              {tableData.columns.map(column => (
                <th key={column.id} style={{ width: column.width }}>
                  <div className="table-header-content">
                    <input
                      type="text"
                      value={column.name}
                      onChange={(e) => updateColumnName(column.id, e.target.value)}
                      className="table-header-input"
                    />
                    <button
                      onClick={() => deleteColumn(column.id)}
                      className="table-header-delete"
                      title="Delete column"
                    >
                      ×
                    </button>
                  </div>
                  <div className="table-column-type">
                    <select
                      value={column.type}
                      onChange={(e) => updateColumnType(column.id, e.target.value)}
                      className="table-type-select"
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="select">Select</option>
                      <option value="multi-select">Multi-select</option>
                      <option value="date">Date</option>
                      <option value="checkbox">Checkbox</option>
                      <option value="url">URL</option>
                    </select>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.rows.map((row, index) => (
              <tr key={row.id}>
                <td className="table-index-cell">
                  <span>{index + 1}</span>
                  <button
                    onClick={() => deleteRow(row.id)}
                    className="table-row-delete"
                    title="Delete row"
                  >
                    ×
                  </button>
                </td>
                {tableData.columns.map(column => (
                  <td key={column.id}>
                    {renderCell(row, column)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableBlock;
