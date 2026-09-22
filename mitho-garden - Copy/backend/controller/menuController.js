import MenuItem from '../models/MenuItem.js';

// Public: get all menu items (with optional category/search filter)
export const getMenuItems = async (req, res) => {
  try {
    const { category, search, availableOnly } = req.query;
    const query = {};

    if (category && category !== 'all') query.category = category;
    if (availableOnly === 'true') query.isAvailable = true;
    if (search) query.name = { $regex: search, $options: 'i' };

    const items = await MenuItem.find(query).sort({ category: 1, name: 1 });

    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({ success: false, message: 'Error fetching menu items', error: error.message });
  }
};

// Public: get a single menu item
export const getMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }
    res.status(200).json({ success: true, item });
  } catch (error) {
    console.error('Get menu item error:', error);
    res.status(500).json({ success: false, message: 'Error fetching menu item', error: error.message });
  }
};

// Admin: create menu item
export const createMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, isVegetarian, isSpicy, isFeatured } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name and price are required' });
    }

    let imagePath = '';
    if (req.file) {
      imagePath = `/uploads/menu/${req.file.filename}`;
    } else if (req.body.image) {
      imagePath = req.body.image;
    }

    const item = await MenuItem.create({
      name,
      description,
      price,
      category: category || 'main',
      isVegetarian: isVegetarian === 'true' || isVegetarian === true,
      isSpicy: isSpicy === 'true' || isSpicy === true,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      image: imagePath
    });

    res.status(201).json({ success: true, message: 'Menu item created', item });
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ success: false, message: 'Error creating menu item', error: error.message });
  }
};

// Admin: update menu item
export const updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    const { name, description, price, category, isVegetarian, isSpicy, isAvailable, isFeatured } = req.body;

    if (name !== undefined) item.name = name;
    if (description !== undefined) item.description = description;
    if (price !== undefined) item.price = price;
    if (category !== undefined) item.category = category;
    if (isVegetarian !== undefined) item.isVegetarian = isVegetarian === 'true' || isVegetarian === true;
    if (isSpicy !== undefined) item.isSpicy = isSpicy === 'true' || isSpicy === true;
    if (isAvailable !== undefined) item.isAvailable = isAvailable === 'true' || isAvailable === true;
    if (isFeatured !== undefined) item.isFeatured = isFeatured === 'true' || isFeatured === true;

    if (req.file) {
      item.image = `/uploads/menu/${req.file.filename}`;
    } else if (req.body.image !== undefined) {
      item.image = req.body.image;
    }

    await item.save();

    res.status(200).json({ success: true, message: 'Menu item updated', item });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ success: false, message: 'Error updating menu item', error: error.message });
  }
};

// Admin: toggle availability quickly
export const toggleAvailability = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }
    item.isAvailable = !item.isAvailable;
    await item.save();
    res.status(200).json({ success: true, message: 'Availability updated', item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error toggling availability', error: error.message });
  }
};

// Admin: delete menu item
export const deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }
    res.status(200).json({ success: true, message: 'Menu item deleted' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ success: false, message: 'Error deleting menu item', error: error.message });
  }
};
