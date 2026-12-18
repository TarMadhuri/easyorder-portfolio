
import { useState, useRef, useEffect } from 'react'
import './App.css'

const initialItems = [
  {
    id: 1,
    description: '',
    remarks: '',
    qty: 1,
    unit: 'PCS',
    rate: 0,
  },
]

// Reusable signature component
function SignatureField({ title }) {
  const canvasRef = useRef(null)
  const drawing = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1

    canvas.width = rect.width * ratio
    canvas.height = rect.height * ratio

    const ctx = canvas.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#222'
  }, [])

  const getPosition = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()

    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const startDrawing = (e) => {
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPosition(e)

    drawing.current = true
    canvas.setPointerCapture(e.pointerId)

    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
  }

  const draw = (e) => {
    if (!drawing.current) return
    e.preventDefault()

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPosition(e)

    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    drawing.current = false
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  return (
    <div className="signature-field">
      <label className="signature-title">{title}</label>

      <input
        className="signature-name"
        type="text"
        placeholder="Type name here"
        aria-label={`${title} name`}
      />

      <div className="signature-pad">
        <canvas
          ref={canvasRef}
          aria-label={`Draw ${title}`}
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
        />
      </div>

      <button
        type="button"
        className="signature-clear no-print"
        onClick={clearSignature}
      >
        Clear Signature
      </button>
    </div>
  )
}

function App() {
  const [company, setCompany] = useState({
    name: 'EASYORDER DEMO COMPANY',
    address: 'DEMO BUSINESS\n123 Example Road, Bangkok 10110',
    phone: 'Contact: 000-000-0000',
    email: 'Email: demo@example.com | Tax ID: DEMO ONLY',
  })

  const [customer, setCustomer] = useState({
    name: '',
    address: '',
    documentNumber: '',
    terms: '',
    date: '',
    dueDate: '',
  })

  const [items, setItems] = useState(initialItems)
  const [payments, setPayments] = useState(0)

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.qty || 0) * Number(item.rate || 0),
    0
  )

  const balance = total - Number(payments || 0)

  const updateItem = (id, field, value) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now(),
        description: '',
        remarks: '',
        qty: 1,
        unit: 'PCS',
        rate: 0,
      },
    ])
  }

  const removeItem = (id) => {
    if (items.length === 1) return
    setItems(items.filter(item => item.id !== id))
  }

  const money = (amount) =>
    Number(amount || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  return (
    <main className="app">
      <header className="topbar no-print">
        <div>
          <div className="brand">
            Easy<span>Order</span>
          </div>
          <p>Order & Billing Management</p>
        </div>

        <button
          className="print-button"
          onClick={() => window.print()}
        >
          Print / Save PDF
        </button>
      </header>

      <section className="document">
        <div className="document-header">
          <div className="company">
            <input
              className="company-name"
              value={company.name}
              onChange={e =>
                setCompany({ ...company, name: e.target.value })
              }
              placeholder="Company Name"
            />

            <textarea
              aria-label="Company address"
              value={company.address}
              onChange={e =>
                setCompany({ ...company, address: e.target.value })
              }
              placeholder="Company address"
              rows={3}
            />

            <input
              value={company.phone}
              onChange={e =>
                setCompany({ ...company, phone: e.target.value })
              }
              placeholder="Phone number"
            />

            <input
              value={company.email}
              onChange={e =>
                setCompany({ ...company, email: e.target.value })
              }
              placeholder="Email / Tax ID"
            />
          </div>

          <div className="document-info">
            <h1>Delivery Note</h1>

            <label>
              Date
              <input
                type="text"
                value={customer.date}
                onChange={e =>
                  setCustomer({ ...customer, date: e.target.value })
                }
                placeholder="Enter Date"
              />
            </label>

            <label>
              Delivery Note #
              <input
                type="text"
                value={customer.documentNumber}
                onChange={e =>
                  setCustomer({
                    ...customer,
                    documentNumber: e.target.value,
                  })
                }
                placeholder="Enter Delivery Note No."
              />
            </label>

            <label>
              Terms
              <input
                type="text"
                value={customer.terms}
                onChange={e =>
                  setCustomer({ ...customer, terms: e.target.value })
                }
                placeholder="Enter Terms"
              />
            </label>

            <label>
              Due Date
              <input
                type="text"
                value={customer.dueDate}
                onChange={e =>
                  setCustomer({ ...customer, dueDate: e.target.value })
                }
                placeholder="Enter Due Date"
              />
            </label>
          </div>
        </div>

        <div className="customer-section">
          <div className="address-box">
            <h3>For</h3>
            <textarea
              value={customer.name}
              onChange={e =>
                setCustomer({ ...customer, name: e.target.value })
              }
              placeholder="Customer name and address"
            />
          </div>

          <div className="address-box">
            <h3>Ship To</h3>
            <textarea
              value={customer.address}
              onChange={e =>
                setCustomer({ ...customer, address: e.target.value })
              }
              placeholder="Delivery address"
            />
          </div>
        </div>

        <div className="items-section">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Remarks</th>
                  <th>Qty</th>
                  <th>U/M</th>
                  <th>Rate</th>
                  <th>Amount</th>
                  <th className="no-print"></th>
                </tr>
              </thead>

              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td>
                      <input
                        value={item.description}
                        onChange={e =>
                          updateItem(item.id, 'description', e.target.value)
                        }
                        placeholder="Product name"
                      />
                    </td>

                    <td>
                      <input
                        value={item.remarks}
                        onChange={e =>
                          updateItem(item.id, 'remarks', e.target.value)
                        }
                        placeholder="Remarks"
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.qty}
                        onChange={e =>
                          updateItem(item.id, 'qty', e.target.value)
                        }
                      />
                    </td>

                    <td>
                      <select
                        value={item.unit}
                        onChange={e =>
                          updateItem(item.id, 'unit', e.target.value)
                        }
                      >
                        <option>PCS</option>
                        <option>KG</option>
                        <option>CTN</option>
                        <option>BOX</option>
                        <option>PACK</option>
                        <option>BAG</option>
                      </select>
                    </td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.rate}
                        onChange={e =>
                          updateItem(item.id, 'rate', e.target.value)
                        }
                      />
                    </td>

                    <td className="amount">
                      {money(
                        Number(item.qty || 0) *
                        Number(item.rate || 0)
                      )}
                    </td>

                    <td className="no-print">
                      <button
                        className="remove-button"
                        onClick={() => removeItem(item.id)}
                        title="Remove item"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            className="add-button no-print"
            onClick={addItem}
          >
            + Add item
          </button>
        </div>

        <div className="summary">
          <div className="summary-row">
            <strong>Total</strong>
            <span>THB {money(total)}</span>
          </div>

          <div className="summary-row">
            <strong>Payments/Credits</strong>
            <input
              className="payment-input"
              type="number"
              min="0"
              value={payments}
              onChange={e => setPayments(e.target.value)}
            />
          </div>

          <div className="summary-row balance-row">
            <strong>Balance Due</strong>
            <strong>THB {money(balance)}</strong>
          </div>
        </div>

        <div className="signature-section">
          <div className="signature-left">
            <SignatureField title="Authorized Signature" />
            <SignatureField title="Delivered By" />
          </div>

          <div className="receiver">
            <p>
              The undersigned have received the goods in good condition.
            </p>
            <SignatureField title="Receiver Signature" />
          </div>
        </div>

        <footer className="document-footer">
          Thank you for your business.
        </footer>
      </section>
    </main>
  )
}

export default App
