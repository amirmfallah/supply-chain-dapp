import React, { useState } from 'react';
import Web3Service from '../services/Web3Service';

const ProductTracker = () => {
  const [productId, setProductId] = useState('');
  const [productHistory, setProductHistory] = useState(null);
  const [authenticity, setAuthenticity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrackProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setProductHistory(null);
    setAuthenticity(null);

    try {
      const historyResult = await Web3Service.getProductHistory(productId);
      const product = historyResult[0];
      const transfers = historyResult[1];
      const checkpoints = historyResult[2];

      const authResult = await Web3Service.verifyAuthenticity(productId);
      const isAuthentic = authResult[0];
      const message = authResult[1];

      setProductHistory({
        product,
        transfers,
        checkpoints
      });

      setAuthenticity({
        isAuthentic,
        message
      });
    } catch (error) {
      setError('Error tracking product: ' + error.message);
    }

    setLoading(false);
  };

  const renderTimeline = () => {
    if (!productHistory) return null;

    const { product, transfers, checkpoints } = productHistory;

    const timelineEvents = [
      {
        type: 'creation',
        timestamp: product.manufactureDate,
        title: 'Product Created',
        details: `Manufactured by ${product.manufacturer}`,
        location: 'Manufacturing Facility'
      }
    ];

    transfers.forEach(transfer => {
      timelineEvents.push({
        type: 'transfer',
        timestamp: transfer.timestamp,
        title: 'Ownership Transfer',
        details: `From ${transfer.from} to ${transfer.to}`,
        notes: transfer.notes,
        location: 'In Transit'
      });
    });

    checkpoints.forEach(checkpoint => {
      timelineEvents.push({
        type: 'checkpoint',
        timestamp: checkpoint.timestamp,
        title: checkpoint.passed ? 'Quality Check Passed' : 'Quality Check Failed',
        details: `Inspector: ${checkpoint.inspector}`,
        notes: checkpoint.qualityNotes,
        location: checkpoint.location,
        passed: checkpoint.passed
      });
    });

    timelineEvents.sort((a, b) => parseInt(a.timestamp) - parseInt(b.timestamp));

    return (
      <div className="timeline">
        <h3>Product Journey</h3>
        {timelineEvents.map((event, index) => (
          <div key={index} className={`timeline-event ${event.type} ${event.passed === false ? 'failed' : ''}`}>
            <div className="timeline-marker"></div>
            <div className="timeline-content">
              <h4>{event.title}</h4>
              <p className="timestamp">{Web3Service.formatTimestamp(event.timestamp)}</p>
              <p className="location"><strong>Location:</strong> {event.location}</p>
              <p className="details">{event.details}</p>
              {event.notes && <p className="notes"><strong>Notes:</strong> {event.notes}</p>}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="product-tracker">
      <div className="search-form">
        <h3>Track Product Journey</h3>
        <form onSubmit={handleTrackProduct}>
          <div className="form-group">
            <label>Product ID:</label>
            <input
              type="number"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              placeholder="Enter product ID to track"
              required
            />
          </div>

          <div className="form-buttons">
            <button type="submit" disabled={loading}>
              {loading ? 'Tracking...' : 'Track Product'}
            </button>
          </div>
        </form>

        {error && (
          <div className="message error">
            {error}
          </div>
        )}
      </div>

      {productHistory && (
        <div className="tracking-results">
          <div className="product-summary">
            <h3>Product Information</h3>
            <div className="product-info-grid">
              <div className="info-item">
                <strong>Name:</strong> {productHistory.product.name}
              </div>
              <div className="info-item">
                <strong>ID:</strong> {productHistory.product.id}
              </div>
              <div className="info-item">
                <strong>Batch Number:</strong> {productHistory.product.batchNumber}
              </div>
              <div className="info-item">
                <strong>Current State:</strong> {Web3Service.getStateString(productHistory.product.state)}
              </div>
              <div className="info-item">
                <strong>Current Owner:</strong> {productHistory.product.currentOwner}
              </div>
              <div className="info-item">
                <strong>Manufacturer:</strong> {productHistory.product.manufacturer}
              </div>
            </div>

            <div className="description">
              <strong>Description:</strong>
              <p>{productHistory.product.description}</p>
            </div>
          </div>

          {authenticity && (
            <div className={`authenticity-status ${authenticity.isAuthentic ? 'authentic' : 'not-authentic'}`}>
              <h3>Authenticity Status</h3>
              <div className="status-indicator">
                {authenticity.isAuthentic ? '✓ AUTHENTIC' : '✗ NOT AUTHENTIC'}
              </div>
              <p>{authenticity.message}</p>
            </div>
          )}

          <div className="statistics">
            <div className="stat-item">
              <h4>{productHistory.transfers.length}</h4>
              <p>Ownership Transfers</p>
            </div>
            <div className="stat-item">
              <h4>{productHistory.checkpoints.length}</h4>
              <p>Quality Checkpoints</p>
            </div>
            <div className="stat-item">
              <h4>{productHistory.checkpoints.filter(c => c.passed).length}</h4>
              <p>Checks Passed</p>
            </div>
          </div>

          {renderTimeline()}
        </div>
      )}
    </div>
  );
};

export default ProductTracker;