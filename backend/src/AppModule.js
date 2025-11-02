const { Module } = require('@shared/infrastructure/container/Module');
const { InfrastructureModule } = require('@shared/infrastructure');
const { UserModule } = require('@features/user');
const { PostModule } = require('@features/post');
const { CommentModule } = require('@features/comment');
const { AttachmentModule } = require('@features/attachment');
const { AuthModule } = require('@features/auth');
const { AdminModule } = require('@features/admin');

class AppModule extends Module {
  constructor() {
    super();
    this.imports = [
      InfrastructureModule,
      UserModule,
      PostModule,
      CommentModule,
      AttachmentModule,
      AuthModule,
      AdminModule
    ];
  }
}

module.exports = { AppModule };

