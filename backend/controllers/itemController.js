const Item = require('../models/Item');
const Chat = require('../models/Chat');

const getItems = async (req, res) => {
  try {
    const filters = {};
    if (req.query.type) filters.type = req.query.type;
    if (req.query.status) filters.status = req.query.status;
    if (req.query.search) {
      filters.name = { $regex: req.query.search, $options: 'i' };
    }

    const items = await Item.find(filters).populate('postedBy', 'fullName usn').sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lostItemsCount = await Item.countDocuments({ type: 'lost' });
    const foundItemsCount = await Item.countDocuments({ type: 'found' });
    const resolvedItemsCount = await Item.countDocuments({ status: 'resolved' });

    const recentItems = await Item.find().populate('postedBy', 'fullName usn').sort({ createdAt: -1 }).limit(10);
    
    // Group items into Today, Yesterday, Upcoming (just basic split for demo)
    const todayItems = recentItems.filter(item => new Date(item.date) >= today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayItems = recentItems.filter(item => new Date(item.date) >= yesterday && new Date(item.date) < today);
    const upcomingItems = recentItems.filter(item => new Date(item.date) > today); // using future date for claim appointments or such

    res.json({
      stats: { lost: lostItemsCount, found: foundItemsCount, resolved: resolvedItemsCount },
      todayItems,
      yesterdayItems,
      upcomingItems
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createItem = async (req, res) => {
  const { type, name, description, location, date } = req.body;
  
  try {
    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const item = await Item.create({
      type,
      name,
      description,
      location,
      date,
      image: imageUrl,
      postedBy: req.user.id
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const claimItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.status !== 'active') {
      return res.status(400).json({ message: 'Item already claimed or resolved' });
    }

    if (item.postedBy.toString() === req.user.id.toString()) {
      return res.status(400).json({ message: 'You cannot claim your own item' });
    }

    item.status = 'claimed';
    item.claimedBy = req.user.id;
    await item.save();

    // Create a chat between owner and claimer
    const chat = await Chat.create({
      item: item._id,
      participants: [item.postedBy, req.user.id]
    });

    res.json({ message: 'Item claimed successfully', chat: chat._id });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const markAsFound = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.postedBy.toString() !== req.user.id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    item.status = 'resolved';
    await item.save();

    res.json({ message: 'Item marked as resolved' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getItems, getDashboardStats, createItem, claimItem, markAsFound };
