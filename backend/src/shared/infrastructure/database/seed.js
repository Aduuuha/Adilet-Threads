const { createDatabase } = require('./connection');
const { UserRepository } = require('@features/user/infrastructure/repositories/UserRepository');
const { PostRepository } = require('@features/post/infrastructure/repositories/postRepository');
const { CommentRepository } = require('@features/comment/infrastructure/repositories/commentRepository');
const { LikeRepository } = require('@features/post/infrastructure/repositories/likeRepository');
const { AuthService } = require('@features/auth/application/services/authService');
const { PostService } = require('@features/post/application/services/postService');
const { CommentService } = require('@features/comment/application/services/commentService');

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');
    
    const db = await createDatabase();
    const userRepository = new UserRepository(db);
    const authService = new AuthService();
    authService.userRepository = userRepository;

    // Check if admin user already exists
    const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@example.com';
    const existingAdmin = await userRepository.findByEmail(adminEmail);

    if (existingAdmin) {
      console.log('Admin user already exists, skipping seed.');
      process.exit(0);
    }

    // Create default admin user
    const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
    
    await authService.register({
      email: adminEmail,
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin'
    });

    console.log('✅ Admin user created successfully!');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log('\n⚠️  Please change the default password after first login!');

    // Create some test users
    const testUsers = [
      {
        email: 'john.doe@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user'
      },
      {
        email: 'jane.smith@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'user'
      },
      {
        email: 'mike.wilson@example.com',
        password: 'password123',
        firstName: 'Mike',
        lastName: 'Wilson',
        role: 'user'
      }
    ];

    console.log('\nCreating test users...');
    const createdUsers = [];
    for (const userData of testUsers) {
      try {
        const user = await authService.register(userData);
        createdUsers.push(user);
        console.log(`✅ Created user: ${userData.email}`);
      } catch (error) {
        console.log(`❌ Failed to create user ${userData.email}: ${error.message}`);
      }
    }

    // Create repositories for posts
    const postRepository = new PostRepository(db);
    const commentRepository = new CommentRepository(db);
    const likeRepository = new LikeRepository(db);
    
    // Create services
    const postService = new PostService();
    postService.postRepository = postRepository;
    postService.userRepository = userRepository;
    postService.likeRepository = likeRepository;
    postService.commentRepository = commentRepository;
    postService.attachmentRepository = null;
    
    const commentService = new CommentService();
    commentService.commentRepository = commentRepository;
    commentService.postRepository = postRepository;
    commentService.userRepository = userRepository;
    commentService.likeRepository = likeRepository;

    // Create test posts
    if (createdUsers.length > 0) {
      console.log('\nCreating test posts...');
      
      const testPosts = [
        {
          userId: createdUsers[0].id,
          content: 'Привет всем! Это мой первый пост в новой социальной сети. Очень рад быть здесь! 🎉'
        },
        {
          userId: createdUsers[1].id,
          content: 'Сегодня отличная погода для прогулки. Кто-нибудь хочет присоединиться? ☀️'
        },
        {
          userId: createdUsers[2].id,
          content: 'Только что закончил читать отличную книгу. Рекомендую всем любителям фантастики! 📚'
        },
        {
          userId: createdUsers[0].id,
          content: 'Работаю над новым проектом. Скоро поделюсь результатами! 💻'
        },
        {
          userId: createdUsers[1].id,
          content: 'Кто-нибудь знает хорошие места для фотосессии в городе? Нужны идеи! 📸'
        }
      ];

      const createdPosts = [];
      for (const postData of testPosts) {
        try {
          const post = await postService.createPost(postData.userId, { content: postData.content });
          createdPosts.push(post);
          console.log(`✅ Created post by user ${postData.userId}`);
        } catch (error) {
          console.log(`❌ Failed to create post: ${error.message}`);
        }
      }

      // Create test comments
      if (createdPosts.length > 0) {
        console.log('\nCreating test comments...');
        
        const testComments = [
          {
            postId: createdPosts[0].id,
            userId: createdUsers[1].id,
            content: 'Добро пожаловать! Рад видеть новых людей здесь 😊'
          },
          {
            postId: createdPosts[0].id,
            userId: createdUsers[2].id,
            content: 'Отличный первый пост! Удачи в освоении платформы'
          },
          {
            postId: createdPosts[1].id,
            userId: createdUsers[0].id,
            content: 'Я бы с удовольствием! Где встречаемся?'
          },
          {
            postId: createdPosts[2].id,
            userId: createdUsers[1].id,
            content: 'Какая книга? Тоже люблю фантастику!'
          },
          {
            postId: createdPosts[3].id,
            userId: createdUsers[2].id,
            content: 'Интересно! Жду с нетерпением результатов'
          }
        ];

        for (const commentData of testComments) {
          try {
            await commentService.createComment(commentData.userId, {
              postId: commentData.postId,
              content: commentData.content
            });
            console.log(`✅ Created comment on post ${commentData.postId}`);
          } catch (error) {
            console.log(`❌ Failed to create comment: ${error.message}`);
          }
        }

        // Create some likes
        console.log('\nCreating test likes...');
        for (let i = 0; i < createdPosts.length && i < 3; i++) {
          try {
            const post = createdPosts[i];
            const liker = createdUsers[(i + 1) % createdUsers.length];
            await postService.likePost(post.id, liker.id);
            console.log(`✅ User ${liker.id} liked post ${post.id}`);
          } catch (error) {
            console.log(`❌ Failed to create like: ${error.message}`);
          }
        }

        // Create a repost
        if (createdPosts.length > 1) {
          try {
            await postService.repost(createdPosts[0].id, createdUsers[2].id, 'Полностью согласен с этим постом!');
            console.log('✅ Created test repost');
          } catch (error) {
            console.log(`❌ Failed to create repost: ${error.message}`);
          }
        }
      }
    }

    console.log('\n🎉 Database seeding completed!');
    console.log('\nYou can now start the server with: npm run dev');
    console.log(`Admin panel: http://localhost:${process.env.PORT || 3000}/admin`);
    console.log(`API documentation: http://localhost:${process.env.PORT || 3000}/api-docs`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
