const SupplyChain = artifacts.require("SupplyChain");

contract("SupplyChain", (accounts) => {
    let supplyChainInstance;

    const owner = accounts[0];
    const manufacturer = accounts[1];
    const distributor = accounts[2];
    const retailer = accounts[3];
    const consumer = accounts[4];

    // Role constants
    const MANUFACTURER_ROLE = 0;
    const DISTRIBUTOR_ROLE = 1;
    const RETAILER_ROLE = 2;
    const CONSUMER_ROLE = 3;

    // State constants
    const MANUFACTURED = 0;
    const DISTRIBUTED = 1;
    const RETAILED = 2;
    const SOLD = 3;

    beforeEach(async () => {
        supplyChainInstance = await SupplyChain.new({ from: owner });
    });

    describe("Basic Functionality", () => {
        it("should deploy successfully", async () => {
            assert(supplyChainInstance.address !== "");
            console.log("✓ Contract deployed at:", supplyChainInstance.address);
        });

        it("should register stakeholders", async () => {
            // Register manufacturer
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Manufacturing", { from: owner });
            const manufacturerData = await supplyChainInstance.getStakeholder(manufacturer);

            assert.equal(manufacturerData.name, "ACME Manufacturing");
            assert.equal(manufacturerData.role.toString(), MANUFACTURER_ROLE.toString());
            assert.equal(manufacturerData.isActive, true);

            console.log("✓ Manufacturer registered:", manufacturerData.name);

            // Register distributor
            await supplyChainInstance.registerStakeholder(distributor, DISTRIBUTOR_ROLE, "Global Distribution", { from: owner });
            const distributorData = await supplyChainInstance.getStakeholder(distributor);

            assert.equal(distributorData.name, "Global Distribution");
            assert.equal(distributorData.role.toString(), DISTRIBUTOR_ROLE.toString());

            console.log("✓ Distributor registered:", distributorData.name);
        });

        it("should create and manage products", async () => {
            // Register manufacturer first
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Manufacturing", { from: owner });

            // Create product
            await supplyChainInstance.createProduct("Organic Coffee", "Premium beans", "BATCH001", { from: manufacturer });

            const product = await supplyChainInstance.getProduct(1);
            assert.equal(product.name, "Organic Coffee");
            assert.equal(product.description, "Premium beans");
            assert.equal(product.batchNumber, "BATCH001");
            assert.equal(product.manufacturer, manufacturer);
            assert.equal(product.currentOwner, manufacturer);
            assert.equal(product.state.toString(), MANUFACTURED.toString());

            console.log("✓ Product created:", product.name, "- Batch:", product.batchNumber);

            const productCounter = await supplyChainInstance.productCounter();
            assert.equal(productCounter.toString(), "1");

            console.log("✓ Product counter:", productCounter.toString());
        });

        it("should transfer products through supply chain", async () => {
            // Setup stakeholders
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Manufacturing", { from: owner });
            await supplyChainInstance.registerStakeholder(distributor, DISTRIBUTOR_ROLE, "Global Distribution", { from: owner });
            await supplyChainInstance.registerStakeholder(retailer, RETAILER_ROLE, "Best Retail", { from: owner });

            // Create product
            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });

            // Transfer from manufacturer to distributor
            await supplyChainInstance.transferProduct(1, distributor, "Shipped to distributor", { from: manufacturer });

            let product = await supplyChainInstance.getProduct(1);
            assert.equal(product.currentOwner, distributor);
            assert.equal(product.state.toString(), DISTRIBUTED.toString());

            console.log("✓ Product transferred to distributor, state:", product.state.toString());

            // Transfer from distributor to retailer
            await supplyChainInstance.transferProduct(1, retailer, "Shipped to retailer", { from: distributor });

            product = await supplyChainInstance.getProduct(1);
            assert.equal(product.currentOwner, retailer);
            assert.equal(product.state.toString(), RETAILED.toString());

            console.log("✓ Product transferred to retailer, state:", product.state.toString());
        });

        it("should add quality checkpoints", async () => {
            // Setup
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Manufacturing", { from: owner });
            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });

            // Add checkpoint
            await supplyChainInstance.addCheckpoint(1, "Manufacturing Plant A", "Quality check passed", true, { from: manufacturer });

            const checkpoints = await supplyChainInstance.getProductCheckpoints(1);
            assert.equal(checkpoints.length, 1);
            assert.equal(checkpoints[0].location, "Manufacturing Plant A");
            assert.equal(checkpoints[0].qualityNotes, "Quality check passed");
            assert.equal(checkpoints[0].passed, true);
            assert.equal(checkpoints[0].inspector, manufacturer);

            console.log("✓ Quality checkpoint added:", checkpoints[0].location);
        });

        it("should verify product authenticity", async () => {
            // Setup
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Manufacturing", { from: owner });
            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });

            // Add passing checkpoint
            await supplyChainInstance.addCheckpoint(1, "Plant A", "Quality OK", true, { from: manufacturer });

            const result = await supplyChainInstance.verifyAuthenticity(1);
            const isAuthentic = result[0];
            const message = result[1];

            assert.equal(isAuthentic, true);
            assert.equal(message, "Product is authentic and passed all checkpoints");

            console.log("✓ Product authenticity verified:", message);
        });

        it("should retrieve complete product history", async () => {
            // Setup
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Manufacturing", { from: owner });
            await supplyChainInstance.registerStakeholder(distributor, DISTRIBUTOR_ROLE, "Global Distribution", { from: owner });

            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });

            // Add checkpoint and transfer
            await supplyChainInstance.addCheckpoint(1, "Plant A", "Initial check", true, { from: manufacturer });
            await supplyChainInstance.transferProduct(1, distributor, "Shipped to distributor", { from: manufacturer });

            const history = await supplyChainInstance.getProductHistory(1);
            const product = history[0];
            const transfers = history[1];
            const checkpoints = history[2];

            // Verify product
            assert.equal(product.name, "Test Product");
            assert.equal(product.currentOwner, distributor);

            // Verify transfers
            assert.equal(transfers.length, 1);
            assert.equal(transfers[0].from, manufacturer);
            assert.equal(transfers[0].to, distributor);

            // Verify checkpoints
            assert.equal(checkpoints.length, 1);
            assert.equal(checkpoints[0].location, "Plant A");

            console.log("✓ Complete product history retrieved");
            console.log("  - Transfers:", transfers.length);
            console.log("  - Checkpoints:", checkpoints.length);
        });

        it("should list all products", async () => {
            // Setup
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Manufacturing", { from: owner });

            // Create multiple products
            await supplyChainInstance.createProduct("Product 1", "Desc 1", "BATCH001", { from: manufacturer });
            await supplyChainInstance.createProduct("Product 2", "Desc 2", "BATCH002", { from: manufacturer });
            await supplyChainInstance.createProduct("Product 3", "Desc 3", "BATCH003", { from: manufacturer });

            const productIds = await supplyChainInstance.getAllProducts();
            assert.equal(productIds.length, 3);

            for (let i = 0; i < productIds.length; i++) {
                assert.equal(productIds[i].toString(), (i + 1).toString());
            }

            console.log("✓ All products listed:", productIds.length, "products");
        });
    });

    describe("Access Control", () => {
        it("should prevent unauthorized product creation", async () => {
            try {
                await supplyChainInstance.createProduct("Unauthorized Product", "Description", "BATCH001", { from: accounts[5] });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
                console.log("✓ Unauthorized product creation prevented");
            }
        });

        it("should prevent non-owner from registering stakeholders", async () => {
            try {
                await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test", { from: accounts[5] });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert") || error.message.includes("Only owner"));
                console.log("✓ Non-owner stakeholder registration prevented");
            }
        });
    });
});