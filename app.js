require('dotenv').config();
const mongoose = require('mongoose');
const prompt = require('prompt-sync')({ sigint: true });

const Customer = require('./models/customer');

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

function showMenu() {
  console.log('\nWhat would you like to do?\n');
  console.log('  1. Create a customer');
  console.log('  2. View all customers');
  console.log('  3. Update a customer');
  console.log('  4. Delete a customer');
  console.log('  5. Quit\n');
}

function getNumberInput(question) {
  while (true) {
    const input = prompt(question).trim();
    const num = Number(input);
    if (!Number.isNaN(num)) return num;
    console.log('Please enter a valid number.');
  }
}

async function createCustomer() {
  const name = prompt('Customer name: ').trim();
  const age = getNumberInput('Customer age: ');
  const created = await Customer.create({ name, age });
  console.log(`Created: ${created._id} -- Name: ${created.name}, Age: ${created.age}`);
}

async function viewCustomers() {
  const customers = await Customer.find({});
  if (customers.length === 0) {
    console.log('No customers found.');
    return;
  }
  customers.forEach(c => {
    console.log(`id: ${c._id} --  Name: ${c.name}, Age: ${c.age}`);
  });
}

async function pickCustomerId() {
  const customers = await Customer.find({});
  if (customers.length === 0) {
    console.log('No customers found.');
    return null;
  }

  console.log('\nBelow is a list of customers:\n');
  customers.forEach(c => {
    console.log(`id: ${c._id} --  Name: ${c.name}, Age: ${c.age}`);
  });

  const id = prompt('\nCopy and paste the id: ').trim();
  return id || null;
}

async function updateCustomer() {
  const id = await pickCustomerId();
  if (!id) return;

  const newName = prompt('What is the customers new name? ').trim();
  const newAge = getNumberInput('What is the customers new age? ');

  const updated = await Customer.findByIdAndUpdate(
    id,
    { name: newName, age: newAge },
    { new: true }
  );

  if (!updated) {
    console.log('Customer not found (check the id).');
    return;
  }

  console.log(`Updated: ${updated._id} -- Name: ${updated.name}, Age: ${updated.age}`);
}

async function deleteCustomer() {
  const id = await pickCustomerId();
  if (!id) return;

  const deleted = await Customer.findByIdAndDelete(id);

  if (!deleted) {
    console.log('Customer not found (check the id).');
    return;
  }

  console.log(`Deleted: ${deleted._id} -- Name: ${deleted.name}, Age: ${deleted.age}`);
}

async function quit() {
  console.log('exiting...');
  await mongoose.connection.close();
  process.exit(0);
}

async function main() {
  console.log('Welcome to the CRM');
  await connectDB();

  while (true) {
    showMenu();
    const choice = prompt('Number of action to run: ').trim();

    try {
      if (choice === '1') await createCustomer();
      else if (choice === '2') await viewCustomers();
      else if (choice === '3') await updateCustomer();
      else if (choice === '4') await deleteCustomer();
      else if (choice === '5') await quit();
      else console.log('Please choose 1-5.');
    } catch (err) {
      console.log('Something went wrong:', err.message);
    }
  }
}

main();
