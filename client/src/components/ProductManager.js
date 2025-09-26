import React, { useState, useEffect } from 'react';
import Web3Service from '../services/Web3Service';

const ProductManager = ({ showCreateForm, currentStakeholder }) => {
  const [products, setProducts] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    batchNumber: ''
  });
  const [transferData, setTransferData] = useState({
    productId: '',
    to: '',
    notes: ''
  });
  const [checkpointData, setCheckpointData] = useState({
    productId: '',
    location: '',
    qualityNotes: '',
    passed: true
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [activeAction, setActiveAction] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const productIds = await Web3Service.getAllProducts();
      const productList = [];

      if (productIds && productIds.length > 0) {
        for (const id of productIds) {
          try {
            const product = await Web3Service.getProduct(id);
            productList.push({
              id: Number(id),
              ...product
            });
          } catch (error) {
            console.error(`Error loading product ${id}:`, error);
          }
        }
      }

      setProducts(productList);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]); // Set empty array on error
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await Web3Service.createProduct(
        newProduct.name,
        newProduct.description,
        newProduct.batchNumber
      );

      setMessage('Product created successfully!');
      setNewProduct({ name: '', description: '', batchNumber: '' });
      loadProducts();
    } catch (error) {
      setMessage('Error creating product: ' + error.message);
    }

    setLoading(false);
  };

  const handleTransferProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await Web3Service.transferProduct(
        transferData.productId,
        transferData.to,
        transferData.notes
      );

      setMessage('Product transferred successfully!');
      setTransferData({ productId: '', to: '', notes: '' });
      setActiveAction('');
      loadProducts();
    } catch (error) {
      setMessage('Error transferring product: ' + error.message);
    }

    setLoading(false);
  };

  const handleAddCheckpoint = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await Web3Service.addCheckpoint(
        checkpointData.productId,
        checkpointData.location,
        checkpointData.qualityNotes,
        checkpointData.passed
      );

      setMessage('Quality checkpoint added successfully!');
      setCheckpointData({ productId: '', location: '', qualityNotes: '', passed: true });
      setActiveAction('');
      loadProducts();
    } catch (error) {
      setMessage('Error adding checkpoint: ' + error.message);
    }

    setLoading(false);
  };

  const canManageProduct = (product) => {
    if (!currentStakeholder) return false;
    return product.currentOwner.toLowerCase() === currentStakeholder.walletAddress.toLowerCase();
  };

  const canCreateProduct = () => {
    return currentStakeholder && Number(currentStakeholder.role) === 0; // MANUFACTURER
  };

  const canAddCheckpoint = () => {
    return currentStakeholder && [0, 1, 2].includes(Number(currentStakeholder.role)); // MANUFACTURER, DISTRIBUTOR, RETAILER
  };

  return (
    <div className="product-manager">
      {showCreateForm && canCreateProduct() && (
        <div className="create-form">
          <h3>Create New Product</h3>
          <form onSubmit={handleCreateProduct}>
            <div className="form-group">
              <label>Product Name:</label>
              <input
                type="text"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Description:</label>
              <textarea
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Batch Number:</label>
              <input
                type="text"
                value={newProduct.batchNumber}
                onChange={(e) => setNewProduct({ ...newProduct, batchNumber: e.target.value })}
                required
              />
            </div>

            <div className="form-buttons">
              <button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeAction === 'transfer' && (
        <div className="transfer-form">
          <h3>Transfer Product</h3>
          <form onSubmit={handleTransferProduct}>
            <div className="form-group">
              <label>Product ID:</label>
              <input
                type="number"
                value={transferData.productId}
                onChange={(e) => setTransferData({ ...transferData, productId: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Transfer To (Address):</label>
              <input
                type="text"
                value={transferData.to}
                onChange={(e) => setTransferData({ ...transferData, to: e.target.value })}
                placeholder="0x..."
                required
              />
            </div>

            <div className="form-group">
              <label>Notes:</label>
              <textarea
                value={transferData.notes}
                onChange={(e) => setTransferData({ ...transferData, notes: e.target.value })}
                placeholder="Transfer notes..."
              />
            </div>

            <div className="form-buttons">
              <button type="submit" disabled={loading}>
                {loading ? 'Transferring...' : 'Transfer Product'}
              </button>
              <button type="button" onClick={() => setActiveAction('')}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {activeAction === 'checkpoint' && canAddCheckpoint() && (
        <div className="checkpoint-form">
          <h3>Add Quality Checkpoint</h3>
          <form onSubmit={handleAddCheckpoint}>
            <div className="form-group">
              <label>Product ID:</label>
              <input
                type="number"
                value={checkpointData.productId}
                onChange={(e) => setCheckpointData({ ...checkpointData, productId: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Location:</label>
              <input
                type="text"
                value={checkpointData.location}
                onChange={(e) => setCheckpointData({ ...checkpointData, location: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Quality Notes:</label>
              <textarea
                value={checkpointData.qualityNotes}
                onChange={(e) => setCheckpointData({ ...checkpointData, qualityNotes: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={checkpointData.passed}
                  onChange={(e) => setCheckpointData({ ...checkpointData, passed: e.target.checked })}
                />
                Quality Check Passed
              </label>
            </div>

            <div className="form-buttons">
              <button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Checkpoint'}
              </button>
              <button type="button" onClick={() => setActiveAction('')}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      <div className="action-buttons">
        {showCreateForm && (
          <>
            <button onClick={() => setActiveAction('transfer')}>Transfer Product</button>
            {canAddCheckpoint() && (
              <button onClick={() => setActiveAction('checkpoint')}>Add Quality Checkpoint</button>
            )}
          </>
        )}
      </div>

      <div className="product-list">
        <div className="section-header">
          <h3>Products</h3>
          <span>{products ? `${products.length} total` : 'Loading...'}</span>
        </div>
        {!products ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found. Create your first product as a manufacturer!</p>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <h4>{product.name}</h4>
                <p><strong>ID:</strong> {product.id}</p>
                <p><strong>Batch:</strong> {product.batchNumber}</p>
                <p><strong>Description:</strong> {product.description}</p>
                <p><strong>State:</strong> <span className={`status-badge ${Web3Service.getStateString(product.state).toLowerCase()}`}>{Web3Service.getStateString(product.state)}</span></p>
                <p><strong>Current Owner:</strong> {product.currentOwner}</p>
                <p><strong>Manufactured:</strong> {Web3Service.formatTimestamp(product.manufactureDate)}</p>

                {canManageProduct(product) && (
                  <div className="product-actions">
                    <small>You own this product</small>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductManager;