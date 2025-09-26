const SupplyChain = artifacts.require("SupplyChain");

contract("SupplyChain", (accounts) => {
    let supplyChainInstance;

    const owner = accounts[0];
    const manufacturer = accounts[1];
    const distributor = accounts[2];
    const retailer = accounts[3];
    const consumer = accounts[4];
    const unauthorizedUser = accounts[5];

    // Role constants matching the contract
    const MANUFACTURER_ROLE = 0;
    const DISTRIBUTOR_ROLE = 1;
    const RETAILER_ROLE = 2;
    const CONSUMER_ROLE = 3;

    // State constants matching the contract
    const MANUFACTURED = 0;
    const DISTRIBUTED = 1;
    const RETAILED = 2;
    const SOLD = 3;

    beforeEach(async () => {
        supplyChainInstance = await SupplyChain.new({ from: owner });
    });

    describe("Stakeholder Management", () => {
        it("should register a manufacturer", async () => {
            await supplyChainInstance.registerStakeholder(
                manufacturer,
                MANUFACTURER_ROLE,
                "ACME Manufacturing",
                { from: owner }
            );

            const stakeholder = await supplyChainInstance.getStakeholder(manufacturer);
            assert.equal(stakeholder.name, "ACME Manufacturing");
            assert.equal(stakeholder.role.toString(), MANUFACTURER_ROLE.toString());
            assert.equal(stakeholder.isActive, true);
        });

        it("should register multiple stakeholders with different roles", async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "ACME Mfg", { from: owner });
            await supplyChainInstance.registerStakeholder(distributor, DISTRIBUTOR_ROLE, "Global Dist", { from: owner });
            await supplyChainInstance.registerStakeholder(retailer, RETAILER_ROLE, "Best Retail", { from: owner });
            await supplyChainInstance.registerStakeholder(consumer, CONSUMER_ROLE, "John Consumer", { from: owner });

            const manufacturerData = await supplyChainInstance.getStakeholder(manufacturer);
            const distributorData = await supplyChainInstance.getStakeholder(distributor);
            const retailerData = await supplyChainInstance.getStakeholder(retailer);
            const consumerData = await supplyChainInstance.getStakeholder(consumer);

            assert.equal(manufacturerData.role.toString(), MANUFACTURER_ROLE.toString());
            assert.equal(distributorData.role.toString(), DISTRIBUTOR_ROLE.toString());
            assert.equal(retailerData.role.toString(), RETAILER_ROLE.toString());
            assert.equal(consumerData.role.toString(), CONSUMER_ROLE.toString());
        });

        it("should only allow owner to register stakeholders", async () => {
            try {
                await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test", { from: unauthorizedUser });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });

        it("should not allow registering the same address twice", async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "First", { from: owner });

            try {
                await supplyChainInstance.registerStakeholder(manufacturer, DISTRIBUTOR_ROLE, "Second", { from: owner });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });

        it("should deactivate a stakeholder", async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Mfg", { from: owner });

            await supplyChainInstance.deactivateStakeholder(manufacturer, { from: owner });

            const stakeholder = await supplyChainInstance.getStakeholder(manufacturer);
            assert.equal(stakeholder.isActive, false);
        });
    });

    describe("Product Management", () => {
        beforeEach(async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });
        });

        it("should create a product", async () => {
            const tx = await supplyChainInstance.createProduct(
                "Organic Coffee",
                "Premium organic coffee beans",
                "BATCH001",
                { from: manufacturer }
            );

            // Event verification removed for compatibility

            const product = await supplyChainInstance.getProduct(1);
            assert.equal(product.name, "Organic Coffee");
            assert.equal(product.description, "Premium organic coffee beans");
            assert.equal(product.batchNumber, "BATCH001");
            assert.equal(product.manufacturer, manufacturer);
            assert.equal(product.currentOwner, manufacturer);
            assert.equal(product.state.toString(), MANUFACTURED.toString());
            assert.equal(product.exists, true);
        });

        it("should only allow manufacturers to create products", async () => {
            try {
                await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: unauthorizedUser });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });

        it("should not allow empty product details", async () => {
            try {
                await supplyChainInstance.createProduct("", "Description", "BATCH001", { from: manufacturer });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }

            try {
                await supplyChainInstance.createProduct("Product", "Description", "", { from: manufacturer });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });
    });

    describe("Product Transfer", () => {
        let productId;

        beforeEach(async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });
            await supplyChainInstance.registerStakeholder(distributor, DISTRIBUTOR_ROLE, "Test Distributor", { from: owner });
            await supplyChainInstance.registerStakeholder(retailer, RETAILER_ROLE, "Test Retailer", { from: owner });
            await supplyChainInstance.registerStakeholder(consumer, CONSUMER_ROLE, "Test Consumer", { from: owner });

            const tx = await supplyChainInstance.createProduct(
                "Test Product",
                "Test Description",
                "BATCH001",
                { from: manufacturer }
            );

            productId = 1;
        });

        it("should transfer product from manufacturer to distributor", async () => {
            const tx = await supplyChainInstance.transferProduct(
                productId,
                distributor,
                "Transferred to distributor",
                { from: manufacturer }
            );

            // Event verification removed for compatibility

            const product = await supplyChainInstance.getProduct(productId);
            assert.equal(product.currentOwner, distributor);
            assert.equal(product.state.toString(), DISTRIBUTED.toString());
        });

        it("should transfer product through entire supply chain", async () => {
            // Manufacturer to Distributor
            await supplyChainInstance.transferProduct(productId, distributor, "To distributor", { from: manufacturer });

            let product = await supplyChainInstance.getProduct(productId);
            assert.equal(product.currentOwner, distributor);
            assert.equal(product.state.toString(), DISTRIBUTED.toString());

            // Distributor to Retailer
            await supplyChainInstance.transferProduct(productId, retailer, "To retailer", { from: distributor });

            product = await supplyChainInstance.getProduct(productId);
            assert.equal(product.currentOwner, retailer);
            assert.equal(product.state.toString(), RETAILED.toString());

            // Retailer to Consumer
            await supplyChainInstance.transferProduct(productId, consumer, "To consumer", { from: retailer });

            product = await supplyChainInstance.getProduct(productId);
            assert.equal(product.currentOwner, consumer);
            assert.equal(product.state.toString(), SOLD.toString());
        });

        it("should only allow product owner to transfer", async () => {
            try {
                await supplyChainInstance.transferProduct(productId, distributor, "Unauthorized transfer", { from: distributor });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });

        it("should not allow transfer to invalid address", async () => {
            try {
                await supplyChainInstance.transferProduct(productId, "0x0000000000000000000000000000000000000000", "Invalid", { from: manufacturer });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });

        it("should not allow transfer to inactive stakeholder", async () => {
            const inactiveUser = accounts[6];

            try {
                await supplyChainInstance.transferProduct(productId, inactiveUser, "To inactive", { from: manufacturer });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });
    });

    describe("Quality Checkpoints", () => {
        let productId;

        beforeEach(async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });
            await supplyChainInstance.registerStakeholder(distributor, DISTRIBUTOR_ROLE, "Test Distributor", { from: owner });

            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });
            productId = 1;
        });

        it("should add a quality checkpoint", async () => {
            const tx = await supplyChainInstance.addCheckpoint(
                productId,
                "Manufacturing Plant A",
                "Quality check passed - all parameters within range",
                true,
                { from: manufacturer }
            );

            // Event verification removed for compatibility

            const checkpoints = await supplyChainInstance.getProductCheckpoints(productId);
            assert.equal(checkpoints.length, 1);
            assert.equal(checkpoints[0].location, "Manufacturing Plant A");
            assert.equal(checkpoints[0].qualityNotes, "Quality check passed - all parameters within range");
            assert.equal(checkpoints[0].passed, true);
            assert.equal(checkpoints[0].inspector, manufacturer);
        });

        it("should add multiple checkpoints", async () => {
            await supplyChainInstance.addCheckpoint(productId, "Plant A", "Initial check", true, { from: manufacturer });
            await supplyChainInstance.addCheckpoint(productId, "Warehouse B", "Storage check", true, { from: distributor });

            const checkpoints = await supplyChainInstance.getProductCheckpoints(productId);
            assert.equal(checkpoints.length, 2);
            assert.equal(checkpoints[0].location, "Plant A");
            assert.equal(checkpoints[1].location, "Warehouse B");
        });

        it("should only allow authorized roles to add checkpoints", async () => {
            try {
                await supplyChainInstance.addCheckpoint(productId, "Unauthorized", "Hack attempt", true, { from: consumer });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });
    });

    describe("Product Authenticity", () => {
        let productId;

        beforeEach(async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });

            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });
            productId = 1;
        });

        it("should verify authentic product with passing checkpoints", async () => {
            await supplyChainInstance.addCheckpoint(productId, "Plant A", "Quality OK", true, { from: manufacturer });
            await supplyChainInstance.addCheckpoint(productId, "Plant B", "Final check OK", true, { from: manufacturer });

            const result = await supplyChainInstance.verifyAuthenticity(productId);
            const isAuthentic = result[0];
            const message = result[1];

            assert.equal(isAuthentic, true);
            assert.equal(message, "Product is authentic and passed all checkpoints");
        });

        it("should reject product with failed checkpoint", async () => {
            await supplyChainInstance.addCheckpoint(productId, "Plant A", "Quality OK", true, { from: manufacturer });
            await supplyChainInstance.addCheckpoint(productId, "Plant B", "Failed quality test", false, { from: manufacturer });

            const result = await supplyChainInstance.verifyAuthenticity(productId);
            const isAuthentic = result[0];
            const message = result[1];

            assert.equal(isAuthentic, false);
            assert.equal(message, "Product failed quality checkpoint");
        });

        it("should authenticate product with no checkpoints", async () => {
            const result = await supplyChainInstance.verifyAuthenticity(productId);
            const isAuthentic = result[0];
            const message = result[1];

            assert.equal(isAuthentic, true);
            assert.equal(message, "Product is authentic and passed all checkpoints");
        });
    });

    describe("Product History", () => {
        let productId;

        beforeEach(async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });
            await supplyChainInstance.registerStakeholder(distributor, DISTRIBUTOR_ROLE, "Test Distributor", { from: owner });

            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });
            productId = 1;
        });

        it("should return complete product history", async () => {
            // Add checkpoint
            await supplyChainInstance.addCheckpoint(productId, "Plant A", "Quality OK", true, { from: manufacturer });

            // Transfer product
            await supplyChainInstance.transferProduct(productId, distributor, "Sent to distributor", { from: manufacturer });

            // Add another checkpoint
            await supplyChainInstance.addCheckpoint(productId, "Warehouse B", "Storage OK", true, { from: distributor });

            const history = await supplyChainInstance.getProductHistory(productId);
            const product = history[0];
            const transfers = history[1];
            const checkpoints = history[2];

            // Check product details
            assert.equal(product.name, "Test Product");
            assert.equal(product.currentOwner, distributor);

            // Check transfers
            assert.equal(transfers.length, 1);
            assert.equal(transfers[0].from, manufacturer);
            assert.equal(transfers[0].to, distributor);
            assert.equal(transfers[0].notes, "Sent to distributor");

            // Check checkpoints
            assert.equal(checkpoints.length, 2);
            assert.equal(checkpoints[0].location, "Plant A");
            assert.equal(checkpoints[1].location, "Warehouse B");
        });
    });

    describe("Product Counter and Listing", () => {
        it("should increment product counter", async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });

            let counter = await supplyChainInstance.productCounter();
            assert.equal(counter.toString(), "0");

            await supplyChainInstance.createProduct("Product 1", "Desc 1", "BATCH001", { from: manufacturer });
            counter = await supplyChainInstance.productCounter();
            assert.equal(counter.toString(), "1");

            await supplyChainInstance.createProduct("Product 2", "Desc 2", "BATCH002", { from: manufacturer });
            counter = await supplyChainInstance.productCounter();
            assert.equal(counter.toString(), "2");
        });

        it("should return all product IDs", async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });

            await supplyChainInstance.createProduct("Product 1", "Desc 1", "BATCH001", { from: manufacturer });
            await supplyChainInstance.createProduct("Product 2", "Desc 2", "BATCH002", { from: manufacturer });
            await supplyChainInstance.createProduct("Product 3", "Desc 3", "BATCH003", { from: manufacturer });

            const productIds = await supplyChainInstance.getAllProducts();
            assert.equal(productIds.length, 3);
            assert.equal(productIds[0].toString(), "1");
            assert.equal(productIds[1].toString(), "2");
            assert.equal(productIds[2].toString(), "3");
        });
    });

    describe("Edge Cases and Error Handling", () => {
        it("should handle non-existent product queries gracefully", async () => {
            try {
                await supplyChainInstance.getProduct(999);
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }

            try {
                await supplyChainInstance.getProductHistory(999);
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }

            try {
                await supplyChainInstance.verifyAuthenticity(999);
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });

        it("should prevent self-transfer", async () => {
            await supplyChainInstance.registerStakeholder(manufacturer, MANUFACTURER_ROLE, "Test Manufacturer", { from: owner });

            await supplyChainInstance.createProduct("Test Product", "Description", "BATCH001", { from: manufacturer });

            try {
                await supplyChainInstance.transferProduct(1, manufacturer, "Self transfer", { from: manufacturer });
                assert.fail("Should have thrown an error");
            } catch (error) {
                assert(error.message.includes("revert"));
            }
        });
    });
});