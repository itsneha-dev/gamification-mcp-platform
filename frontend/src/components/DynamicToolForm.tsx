import { useState } from "react";

interface ToolProperty {
  type?: string;
  description?: string;
  enum?: (string | number)[];
  default?: unknown;
}

interface ToolSchema {
  type?: string;
  properties?: Record<string, ToolProperty>;
  required?: string[];
}

interface Props {
  schema: ToolSchema;
  onExecute: (args: Record<string, unknown>) => void;
  loading: boolean;
}

export default function DynamicToolForm({ schema, onExecute, loading }: Props) {
  const [formData, setFormData] = useState<Record<string, unknown>>({});

  const properties = schema.properties || {};
  const requiredFields = schema.required || [];

  const handleChange = (name: string, value: unknown) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const args: Record<string, unknown> = {};

    Object.entries(properties).forEach(([name, property]) => {
      const value = formData[name];

      if (value !== undefined && value !== "") {
        args[name] = value;
      } else if (property.default !== undefined) {
        args[name] = property.default;
      }
    });

    onExecute(args);
  };

  return (
    <form onSubmit={handleSubmit} className="dynamic-form">
      <div className="form-grid">
        {Object.entries(properties).map(([name, property]) => {
          const required = requiredFields.includes(name);

          return (
            <div className="form-field" key={name}>
              <label>
                {name}
                {required && <span className="required">*</span>}
              </label>

              {property.description && (
                <p className="field-description">{property.description}</p>
              )}

              {property.enum ? (
                <select
                  required={required}
                  value={String(formData[name] ?? "")}
                  onChange={(e) => handleChange(name, e.target.value)}
                >
                  <option value="">Select {name}</option>
                  {property.enum.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : property.type === "boolean" ? (
                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={Boolean(formData[name] ?? false)}
                    onChange={(e) => handleChange(name, e.target.checked)}
                  />
                  Enable {name}
                </label>
              ) : (
                <input
                  type={
                    property.type === "number" || property.type === "integer"
                      ? "number"
                      : "text"
                  }
                  required={required}
                  step={property.type === "integer" ? "1" : "any"}
                  placeholder={`Enter ${name}`}
                  value={String(formData[name] ?? "")}
                  onChange={(e) =>
                    handleChange(
                      name,
                      property.type === "number" || property.type === "integer"
                        ? e.target.value === ""
                          ? ""
                          : Number(e.target.value)
                        : e.target.value,
                    )
                  }
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="form-actions">
        <button type="submit" disabled={loading} className="primary-button">
          {loading ? "Executing..." : "Execute Tool"}
        </button>
      </div>
    </form>
  );
}
