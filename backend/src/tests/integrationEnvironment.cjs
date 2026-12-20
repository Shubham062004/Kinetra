const { TestEnvironment } = require('jest-environment-node');
const mongoose = require('mongoose');

module.exports = class IntegrationEnvironment extends TestEnvironment {
    async setup() {
        await super.setup();
        // Load the real MongoDB driver in the host realm, where its BSON serialization runs.
        this.global.integrationMongoose = mongoose;
    }
};
