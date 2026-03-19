-- Run this script in SQL Server Management Studio (SSMS).
-- Recipe = one title; each recipe has multiple steps; ingredients belong to a step and reference Units.

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = N'RecepeDb')
BEGIN
  CREATE DATABASE RecepeDb;
END
GO

USE RecepeDb;
GO

IF OBJECT_ID(N'dbo.RecipeIngredients', N'U') IS NOT NULL
  DROP TABLE dbo.RecipeIngredients;
IF OBJECT_ID(N'dbo.RecipeSteps', N'U') IS NOT NULL
  DROP TABLE dbo.RecipeSteps;
IF OBJECT_ID(N'dbo.Recipes', N'U') IS NOT NULL
  DROP TABLE dbo.Recipes;
IF OBJECT_ID(N'dbo.Units', N'U') IS NOT NULL
  DROP TABLE dbo.Units;
GO

CREATE TABLE dbo.Units (
  Id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  Name NVARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE dbo.Recipes (
  Id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  Title NVARCHAR(200) NOT NULL,
  CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.RecipeSteps (
  Id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  RecipeId INT NOT NULL,
  StepOrder INT NOT NULL,
  Title NVARCHAR(200) NOT NULL,
  CONSTRAINT FK_RecipeSteps_Recipes FOREIGN KEY (RecipeId)
    REFERENCES dbo.Recipes (Id) ON DELETE CASCADE
);

CREATE TABLE dbo.RecipeIngredients (
  Id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  StepId INT NOT NULL,
  Ingredient NVARCHAR(150) NOT NULL,
  UnitId INT NOT NULL,
  Amount DECIMAL(18, 6) NOT NULL,
  CONSTRAINT FK_RecipeIngredients_Steps FOREIGN KEY (StepId)
    REFERENCES dbo.RecipeSteps (Id) ON DELETE CASCADE,
  CONSTRAINT FK_RecipeIngredients_Units FOREIGN KEY (UnitId)
    REFERENCES dbo.Units (Id)
);

CREATE INDEX IX_RecipeSteps_RecipeId ON dbo.RecipeSteps (RecipeId);
CREATE INDEX IX_RecipeIngredients_StepId ON dbo.RecipeIngredients (StepId);
CREATE INDEX IX_RecipeIngredients_UnitId ON dbo.RecipeIngredients (UnitId);

-- Seed default units
INSERT INTO dbo.Units (Name) VALUES (N'Piece'), (N'g'), (N'ml'), (N'cup'), (N'tbsp'), (N'tsp'), (N'kg'), (N'L');
