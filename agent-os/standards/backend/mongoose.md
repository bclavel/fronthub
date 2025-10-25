# Database/Mongoose Style Guide

## Context

MongoDB and Mongoose ODM specific code style rules for Agent OS projects.

## Schema Design

### Schema Structure
- Use descriptive schema names
- Group related fields together
- Use proper data types
- Implement validation at schema level
- Use indexes for performance

### Field Naming
- Use camelCase for field names
- Use descriptive, clear names
- Avoid abbreviations when possible
- Use consistent naming patterns
- Prefix boolean fields with `is`, `has`, `can`

### Schema Organization
- One schema per file
- Use barrel exports for clean imports
- Group related schemas in folders
- Use consistent file naming

## Mongoose Patterns

### Schema Definition
- Define schemas with proper types
- Use required fields appropriately
- Implement custom validation
- Use virtuals for computed properties
- Use methods for business logic

### Model Usage
- Use descriptive model names
- Implement proper error handling
- Use transactions for complex operations
- Implement proper indexing
- Use lean queries when possible

### Query Patterns
- Use specific queries over general ones
- Implement proper pagination
- Use aggregation for complex queries
- Handle errors gracefully
- Use proper projection

## Code Examples

### User Schema
```typescript
// models/User.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  name: string;
  password: string;
  isActive: boolean;
  role: 'user' | 'admin' | 'moderator';
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    bio?: string;
  };
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  password: {
    type: String,
    required: true,
    minlength: [8, 'Password must be at least 8 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  profile: {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    avatar: {
      type: String,
      default: null
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters']
    }
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light'
    },
    notifications: {
      type: Boolean,
      default: true
    },
    language: {
      type: String,
      default: 'en'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });

// Virtuals
UserSchema.virtual('fullName').get(function() {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Methods
UserSchema.methods.isAdmin = function(): boolean {
  return this.role === 'admin';
};

UserSchema.methods.updateProfile = function(profileData: Partial<IUser['profile']>) {
  this.profile = { ...this.profile, ...profileData };
  return this.save();
};

// Statics
UserSchema.statics.findActiveUsers = function() {
  return this.find({ isActive: true });
};

UserSchema.statics.findByRole = function(role: string) {
  return this.find({ role });
};

// Pre-save middleware
UserSchema.pre('save', function(next) {
  if (this.isModified('password')) {
    // Hash password here
    // this.password = hashPassword(this.password);
  }
  next();
});

export const User = mongoose.model<IUser>('User', UserSchema);
```

### Product Schema with References
```typescript
// models/Product.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  category: mongoose.Types.ObjectId;
  tags: string[];
  images: string[];
  inventory: {
    quantity: number;
    lowStockThreshold: number;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  images: [{
    type: String,
    validate: {
      validator: function(v: string) {
        return /\.(jpg|jpeg|png|gif)$/i.test(v);
      },
      message: 'Image must be a valid image file'
    }
  }],
  inventory: {
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative']
    },
    lowStockThreshold: {
      type: Number,
      default: 10
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
ProductSchema.index({ name: 'text', description: 'text' });
ProductSchema.index({ category: 1 });
ProductSchema.index({ tags: 1 });
ProductSchema.index({ isActive: 1 });

// Virtuals
ProductSchema.virtual('isLowStock').get(function() {
  return this.inventory.quantity <= this.inventory.lowStockThreshold;
});

// Methods
ProductSchema.methods.updateInventory = function(quantity: number) {
  this.inventory.quantity = quantity;
  return this.save();
};

// Statics
ProductSchema.statics.findByCategory = function(categoryId: string) {
  return this.find({ category: categoryId, isActive: true });
};

ProductSchema.statics.searchProducts = function(searchTerm: string) {
  return this.find({
    $text: { $search: searchTerm },
    isActive: true
  });
};

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
```

## Zod Integration with Mongoose

### Schema-First Approach
- Define Zod schemas for all data structures
- Use Zod for API validation before Mongoose operations
- Create shared validation schemas between frontend and backend
- Use Zod transforms for data normalization
- Implement consistent error handling

### Validation Patterns
- Validate API requests with Zod before database operations
- Use Zod for response validation
- Implement field-level and document-level validation
- Handle validation errors gracefully
- Use Zod with Mongoose middleware

### Zod Schema with Mongoose Integration
```typescript
import { z } from 'zod';
import mongoose, { Schema, Document } from 'mongoose';

// Define Zod schema for validation
const UserZodSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  age: z.number().min(18, 'Must be at least 18 years old').optional(),
  role: z.enum(['user', 'admin', 'moderator']).default('user'),
  profile: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    avatar: z.string().url().optional(),
    bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional()
  }),
  preferences: z.object({
    theme: z.enum(['light', 'dark']).default('light'),
    notifications: z.boolean().default(true),
    language: z.string().default('en')
  }).optional()
});

// Infer TypeScript type from Zod schema
type UserData = z.infer<typeof UserZodSchema>;

// Mongoose interface extending Zod type
export interface IUser extends Document, UserData {
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    default: null
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    avatar: { type: String, default: null },
    bio: { type: String, maxlength: 500 }
  },
  preferences: {
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    notifications: { type: Boolean, default: true },
    language: { type: String, default: 'en' }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export const User = mongoose.model<IUser>('User', UserSchema);

// API route with Zod validation
export async function createUser(userData: unknown) {
  try {
    // Validate with Zod before database operation
    const validatedData = UserZodSchema.parse(userData);
    
    // Create user with validated data
    const user = new User(validatedData);
    await user.save();
    
    return user;
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`Validation failed: ${error.errors.map(e => e.message).join(', ')}`);
    }
    throw error;
  }
}
```

### API Route with Zod Validation
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { User } from '@/models/User';

// Request validation schema
const CreateUserRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['user', 'admin', 'moderator']).default('user'),
  profile: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
  })
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request data
    const validatedData = CreateUserRequestSchema.parse(body);
    
    // Create user in database
    const user = new User(validatedData);
    await user.save();
    
    return NextResponse.json({ success: true, user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## Database Operations

### Connection Management
- Use connection pooling
- Handle connection errors
- Implement proper cleanup
- Use environment variables for configuration

### Query Optimization
- Use proper indexes
- Limit result sets
- Use projection to reduce data transfer
- Implement pagination
- Use aggregation pipelines

### Error Handling
- Handle validation errors
- Handle duplicate key errors
- Handle connection errors
- Provide meaningful error messages
- Log errors for debugging

## Performance Considerations

### Indexing Strategy
- Create indexes for frequently queried fields
- Use compound indexes for complex queries
- Monitor index usage
- Remove unused indexes
- Consider partial indexes

### Query Optimization
- Use lean queries when possible
- Implement proper pagination
- Use aggregation for complex operations
- Cache frequently accessed data
- Monitor query performance

## Security

### Data Protection
- Hash sensitive data
- Use proper encryption
- Implement access controls
- Validate all inputs
- Use parameterized queries

### Authentication
- Implement proper user authentication
- Use secure session management
- Implement role-based access
- Use proper password policies
- Implement account lockout

## Best Practices Summary

- **Clear Naming**: Use singular names for models and descriptive field names
- **Timestamps**: Include created and updated timestamps on all schemas
- **Data Integrity**: Use Mongoose validators and database constraints
- **Appropriate Data Types**: Choose data types that match the data's purpose
- **Indexes on Foreign Keys**: Index foreign key columns and frequently queried fields
- **Validation at Multiple Layers**: Implement validation with both Zod and Mongoose
- **Relationship Clarity**: Define relationships clearly with appropriate cascade behaviors
- **Avoid Over-Normalization**: Balance normalization with practical query performance needs
