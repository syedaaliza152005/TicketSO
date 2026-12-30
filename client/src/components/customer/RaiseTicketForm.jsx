
import { useState } from 'react';

function RaiseTicketForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Technical Support');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setLoading(true);

      await onAdd({
        title: title.trim(),
        category,
        description: description.trim(),
        priority
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form ticket-form modern-ticket-form" onSubmit={handleSubmit}>

      <div className="ticket-form-heading">
        <h2>Ticket Information</h2>
        <p>Fill in the details below to submit your support request.</p>
      </div>

      <div className="ticket-form-field">
        <label>Complaint Title</label>
        <input
          type="text"
          placeholder="Example: Payment deducted but order not confirmed"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="ticket-form-row">
        <div className="ticket-form-field">
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Technical Support</option>
            <option>Billing</option>
            <option>Account Issues</option>
            <option>General Enquiry</option>
          </select>
        </div>

        <div className="ticket-form-field">
          <label>Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </select>
        </div>
      </div>

      <div className="ticket-form-field">
        <label>Description</label>
        <textarea
          placeholder="Explain your issue in detail. Include relevant information that can help our support team."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="6"
          required
        />
        <small>Provide as much detail as possible so we can assist you.</small>
      </div>

      {error && (
        <p className="ticket-form-error">{error}</p>
      )}

      <div className="ticket-form-actions">
        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Ticket →'}
        </button>
      </div>

    </form>
  );
}

export default RaiseTicketForm;
